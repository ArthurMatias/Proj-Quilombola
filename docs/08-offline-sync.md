# 08 — Estratégia Offline e Sincronização

[← Voltar ao índice](../README.md)

Conectividade rural intermitente é a **restrição número 1** do projeto. O sistema é **offline-first**: o trabalho de campo nunca depende de sinal. A internet é tratada como um recurso **eventual**, não garantido.

---

## 1. Princípio: offline-first, não offline-tolerante

| Abordagem | Comportamento |
|---|---|
| ❌ Online-first | App quebra ou trava sem sinal |
| ⚠️ Offline-tolerante | Funciona mal sem sinal, alguns recursos |
| ✅ **Offline-first** | **Tudo** funciona localmente; sincroniza quando puder |

O agente cadastra famílias e registra ocorrências o dia inteiro sem sinal; ao voltar à área de cobertura (ou Wi-Fi da associação), tudo sincroniza automaticamente.

---

## 2. Arquitetura offline (PWA)

```mermaid
flowchart TB
    subgraph Dispositivo["📱 Dispositivo (PWA)"]
        UI[UI Next.js]
        SW[Service Worker - Workbox]
        IDB[(IndexedDB - Dexie.js)]
        OUT[(Outbox - fila de operações)]
        TILES[(PMTiles - mapa do território)]
    end
    subgraph Servidor
        API[API NestJS]
        SYNC[Serviço /sync]
        DB[(PostgreSQL)]
    end
    UI --> IDB
    UI --> OUT
    UI --> TILES
    SW -. cache app shell .-> UI
    OUT -->|quando online| SYNC --> API --> DB
    SYNC -->|delta servidor| IDB
```

| Camada | Tecnologia | Papel |
|---|---|---|
| App shell | **Service Worker (Workbox)** | App carrega sem rede (HTML/JS/CSS em cache) |
| Dados locais | **IndexedDB via Dexie.js** | Réplica local de famílias, ocorrências, ações, tipos |
| Fila de escrita | **Outbox pattern** | Operações pendentes aguardando sincronização |
| Mapa offline | **PMTiles** | Tiles do território num único arquivo, sem servidor |
| Mídia | Cache + upload diferido | Fotos comprimidas, enviadas quando houver banda |

---

## 3. Padrão Outbox (fila de operações)

Toda escrita offline vira uma **operação idempotente** na fila local:

```typescript
// Dexie: tabela outbox
interface OperacaoPendente {
  op_id: string;        // uuid gerado no cliente (idempotência)
  entidade: 'familia' | 'ocorrencia' | 'acao' | 'migracao' | 'saude';
  tipo: 'create' | 'update' | 'delete';
  dados: Record<string, unknown>;  // inclui id (uuid) gerado localmente
  base_version?: number;           // versão conhecida (p/ detectar conflito)
  criado_em: string;
}

// Ao registrar uma ocorrência offline:
async function registrarOcorrencia(dados) {
  const id = crypto.randomUUID();           // id definitivo, gerado no cliente
  await db.ocorrencias.put({ ...dados, id, _status: 'pendente' });
  await db.outbox.add({ op_id: crypto.randomUUID(), entidade:'ocorrencia',
                        tipo:'create', dados:{ ...dados, id }, criado_em: agora() });
}
```

Por que **UUID no cliente**: o registro já nasce com seu ID definitivo, então fotos, vínculos e a UI funcionam offline sem esperar o servidor — e a sincronização não precisa "remapear" IDs.

---

## 4. Sincronização delta bidirecional

```mermaid
sequenceDiagram
    participant App
    participant SW as Background Sync
    participant API as /sync
    App->>SW: registra intenção de sincronizar
    Note over SW: dispara quando a rede volta
    SW->>API: POST /sync { ultima_sync, operacoes:[outbox] }
    API->>API: aplica em transação (idempotente por op_id)
    API->>API: resolve conflitos (versão)
    API-->>SW: { aplicadas, conflitos, mudancas_servidor }
    SW->>App: limpa outbox aplicada, marca conflitos, mescla delta
    App->>App: UI atualiza status (sincronizado ✓)
```

- **Background Sync API** dispara a sincronização automaticamente quando a conectividade retorna — sem ação do usuário.
- **Delta**: cliente envia só o que mudou desde `ultima_sincronizacao`; servidor devolve só mudanças relevantes (ex.: status de uma ação que o morador acompanha).
- **Idempotência** por `op_id`: reenvio após queda de rede não duplica.
- Contrato do endpoint em [03 — APIs §3](03-apis.md).

---

## 5. Resolução de conflitos

Coleta de campo tem baixa concorrência (cada agente cuida de famílias distintas), mas o sistema trata conflitos explicitamente:

| Estratégia | Quando aplicar |
|---|---|
| **Server-authoritative + versão** (padrão) | Atualização de registro existente; se `base_version` ≠ versão do servidor → conflito |
| **Last-write-wins com auditoria** | Campos de baixo risco; mantém rastro em `log_auditoria` |
| **Merge por campo** | Quando alterações tocam campos diferentes do mesmo registro |
| **Fila de revisão humana** | Conflito relevante → líder/admin decide na UI |

Conflitos retornados pelo `/sync` aparecem na UI como itens a revisar, nunca sobrescrevem dados silenciosamente em casos sensíveis.

---

## 6. Mapas offline (PMTiles)

O mapa precisa funcionar **sem internet** em campo:

- **Pré-empacotamento**: a malha do território da comunidade (limites IBGE + base) é exportada em **PMTiles** — um arquivo único com range-requests, sem servidor de tiles.
- O arquivo é **baixado uma vez** (no Wi-Fi da associação) e fica em cache no dispositivo.
- O MapLibre lê o PMTiles localmente; pontos de famílias/ocorrências vêm do IndexedDB.
- Camadas dinâmicas (heatmap, score) ficam disponíveis online; offline, o mapa mostra base + dados locais coletados.

```mermaid
flowchart LR
    PREP[Servidor gera PMTiles do território] --> DL[Download único no Wi-Fi]
    DL --> CACHE[(PMTiles em cache no aparelho)]
    CACHE --> MAP[MapLibre renderiza offline]
    IDB[(Pontos locais IndexedDB)] --> MAP
```

---

## 7. Otimização para baixa conectividade e dispositivos modestos

- **Payloads enxutos** (JSON compacto; campos mínimos no delta).
- **Fotos comprimidas** no cliente antes do upload (ex.: redimensionar para ~1024px, qualidade média) e enviadas em segundo plano.
- **Compressão HTTP** (gzip/brotli) e ETags.
- **App leve** (code-splitting, lazy-load do mapa) para rodar em Android antigo.
- **Sincronização incremental** e retomável: se a rede cair no meio, continua de onde parou (operações idempotentes).
- **Indicador de estado sempre visível**: offline / pendente (n itens) / sincronizando / sincronizado.

---

## 8. Resiliência

- Dados locais persistem mesmo se o app fechar ou o aparelho reiniciar (IndexedDB é durável).
- Indisponibilidade do servidor **não** bloqueia o campo — só adia a sincronização.
- Limpeza de outbox só após confirmação do servidor (nunca perde operação não confirmada).
- Cota de armazenamento monitorada; mídia antiga já sincronizada pode ser liberada do cache.

---

[← Anterior: 07 — Migração](07-migracao.md) · [Próximo: 09 — Segurança e LGPD →](09-seguranca-lgpd.md)
