# 01 — Arquitetura do Sistema

[← Voltar ao índice](../README.md)

Este documento descreve a arquitetura completa, o fluxo de dados ponta a ponta e a topologia de implantação.

---

## 1. Visão em camadas

```mermaid
flowchart TB
    subgraph L1["1. Apresentação — Clientes"]
        PWA["PWA Next.js (Agente/Líder/Morador)<br/>offline-first"]
        ADM["Painel Web (Admin/Gestor)<br/>dashboards e relatórios"]
    end
    subgraph L2["2. Borda / Entrega"]
        CDN["CDN / Reverse Proxy (Nginx/Caddy)<br/>TLS, cache estático"]
        TILESRV["Servidor de Vector Tiles<br/>pg_tileserv (MVT)"]
    end
    subgraph L3["3. Aplicação — API"]
        GW["API Gateway / Auth<br/>JWT + RBAC"]
        MOD["Módulos de domínio<br/>Famílias · Ocorrências · Ações · Migração · Saúde · Indicadores"]
        SYNC["Serviço de Sincronização<br/>(delta, conflitos)"]
        REPORT["Serviço de Relatórios<br/>PDF/Excel + anonimização"]
    end
    subgraph L4["4. Processamento assíncrono"]
        JOBS["Workers (pg-boss/BullMQ)<br/>cálculo de indicadores · score · alertas · enriquecimento geo"]
        SCHED["Agendador (cron)"]
    end
    subgraph L5["5. Persistência"]
        PG[("PostgreSQL 16 + PostGIS<br/>operacional + geo + snapshots")]
        OBJ[("Object storage<br/>fotos/anexos/exports")]
        CACHE[("Redis (opcional)<br/>cache + filas")]
    end
    subgraph L6["6. Integrações externas"]
        IBGE["IBGE (malhas + Censo)"]
        GOVAPI["APIs gov (CadÚnico/e-SUS/Palmares)"]
    end

    PWA --> CDN --> GW
    ADM --> CDN --> GW
    PWA -. camadas .-> TILESRV
    ADM -. camadas .-> TILESRV
    GW --> MOD --> PG
    GW --> SYNC --> PG
    GW --> REPORT --> PG & OBJ
    SCHED --> JOBS --> PG
    TILESRV --> PG
    MOD --> OBJ
    JOBS -. ingestão .-> IBGE
    REPORT <--> GOVAPI
    MOD <--> CACHE
```

### Por que estas camadas
- **Cliente PWA** carrega a maior responsabilidade funcional (coleta offline). É um app, não um site.
- **Borda separada para tiles** porque servir geometria é um padrão de carga diferente (cacheável, alto volume) do CRUD transacional.
- **Workers assíncronos** isolam cálculos pesados (score por setor, heatmap, avaliação de regras de alerta) do caminho de request síncrono.
- **Object storage** separa binários (fotos de ocorrências) do banco relacional.

---

## 2. Componentes do back-end (NestJS)

Organização por **módulos de domínio** (DDD leve), cada um com controller, service e repositório:

```
src/
├── auth/                 # login, JWT, refresh, guards RBAC
├── usuarios/             # usuários, perfis, permissões
├── comunidades/          # tenant, território, certificação Palmares
├── familias/             # famílias, membros, domicílios
├── ocorrencias/          # registro, validação, tipos
├── acoes/                # ações/intervenções, status, workflow
├── migracao/             # eventos de migração, fluxo O-D
├── saude/                # registros de saúde básica
├── indicadores/          # snapshots, séries, dashboard
├── alertas/              # regras, motor de avaliação, fila de priorização
├── geo/                  # joins espaciais, tiles, malha IBGE
├── timeline/             # eventos históricos da comunidade
├── relatorios/           # export PDF/Excel + anonimização
├── sync/                 # endpoint de sincronização offline
├── auditoria/            # log imutável (LGPD)
└── shared/               # cripto, RLS context, utilidades geo
```

**Padrões transversais (cross-cutting):**
- **Guards de autorização** (RBAC) + injeção de contexto de **RLS** (`SET app.current_comunidade`, `SET app.current_user`) por request.
- **Interceptor de auditoria** que grava antes/depois em `log_auditoria`.
- **Pipe de criptografia** para campos sensíveis (nome, CPF) na borda do repositório.

---

## 3. Fluxo de dados ponta a ponta

```mermaid
sequenceDiagram
    participant A as Agente (PWA offline)
    participant IDB as IndexedDB + Outbox
    participant API as API NestJS
    participant DB as PostgreSQL/PostGIS
    participant W as Worker (jobs)
    participant D as Dashboard/Mapa

    A->>IDB: 1. Cadastra família / registra ocorrência (offline)
    Note over IDB: dados ficam na fila local
    A->>IDB: 2. Volta à área com sinal
    IDB->>API: 3. POST /sync (lote de operações + versão)
    API->>DB: 4. Persiste (transação) + resolve conflitos
    API->>DB: 5. Enriquecimento geo: ST_Contains → setor/município
    API-->>IDB: 6. Confirmação + IDs servidor + conflitos
    W->>DB: 7. (agendado) recalcula indicadores + score por região
    W->>DB: 8. (agendado/evento) avalia regras → gera alertas
    D->>API: 9. Lê indicadores/alertas (JSON)
    D->>API: 10. Lê camadas de mapa (vector tiles MVT)
```

**Estágios do pipeline de dados:**
1. **Coleta** (offline, no dispositivo) → IndexedDB + outbox.
2. **Sincronização** (delta bidirecional) → API.
3. **Validação** (campos obrigatórios mínimos + validação por pares líder/agente).
4. **Enriquecimento geoespacial** (atribuição automática de setor censitário/município via `ST_Contains`).
5. **Cálculo de indicadores** (jobs agendados → `indicador_snapshot`, `score_regiao`).
6. **Avaliação de alertas** (motor de regras → `alerta`).
7. **Leitura** (dashboards JSON + mapa em vector tiles).
8. **Exportação** (relatórios PDF/Excel; camada pública **anonimizada**).

Detalhe do passo 2 em [08 — Offline e sincronização](08-offline-sync.md); passos 4–5 em [05 — Geo/IBGE](05-geo-ibge.md); passos 7–8 em [06 — Inteligência e alertas](06-inteligencia-alertas.md).

---

## 4. Modelo multicomunidade (multi-tenant)

Para escalar de uma comunidade-piloto para uma rede de quilombos:

- **Discriminador:** `comunidade_id` em todas as tabelas operacionais.
- **Isolamento:** **Row-Level Security (RLS)** do PostgreSQL garante que um usuário só enxerga sua(s) comunidade(s), no nível do banco — defesa em profundidade mesmo se a aplicação falhar.
- **Federação de dados:** cada comunidade governa seus dados; relatórios agregados inter-comunidades só com dados anonimizados e mediante decisão coletiva.

```sql
-- Exemplo de política RLS (ver schema.sql)
ALTER TABLE familia ENABLE ROW LEVEL SECURITY;
CREATE POLICY familia_tenant ON familia
  USING (comunidade_id = current_setting('app.current_comunidade')::uuid);
```

---

## 5. Topologia de implantação

### Opção A — VPS único (piloto, menor custo)
```mermaid
flowchart LR
    subgraph VPS["1 VPS (2 vCPU / 4GB) — Docker Compose"]
        N[Caddy/Nginx TLS]
        W[Web Next.js]
        A[API NestJS]
        T[pg_tileserv]
        B[Worker jobs]
        P[(PostgreSQL+PostGIS)]
        R[(Redis opcional)]
    end
    Internet --> N --> W & A & T
    A --> P
    B --> P
    T --> P
    O[(Object storage S3-compat)]
    A --> O
    BK[(Backups diários off-site)]
    P --> BK
```
Custo típico: faixa de dezenas de reais/mês. Auto-hospedável em nuvem governamental ou provedor nacional.

### Opção B — Escala (rede de comunidades)
- Banco gerenciado (PostgreSQL+PostGIS) com réplicas de leitura para dashboards.
- API e Worker escalados horizontalmente atrás de load balancer.
- Tiles em CDN com cache agressivo.
- Object storage S3 dedicado.

### Estratégia de backup e continuidade
- **Backups diários** automatizados (`pg_dump` lógico + snapshots físicos), retidos off-site e **criptografados**.
- Teste de restauração trimestral.
- Como a coleta é offline-first, uma indisponibilidade do servidor **não** interrompe o trabalho de campo — apenas adia a sincronização.

---

## 6. Decisões arquiteturais (ADR resumido)

| Decisão | Alternativas | Escolha e porquê |
|---|---|---|
| Cliente | App nativo vs **PWA** | PWA: um código, instala sem loja, atualiza fácil, offline via service worker; nativo só se exigir hardware avançado |
| Mapas | Mapbox vs **MapLibre** | MapLibre é open source, sem custo de token nem limites de uso — crítico para sustentabilidade |
| Tiles | GeoJSON cru vs **Vector Tiles (MVT)** | MVT escala para milhares de geometrias; GeoJSON só p/ camadas pequenas |
| Filas | Redis/BullMQ vs **pg-boss** | pg-boss usa o próprio Postgres → zero infra extra no piloto |
| ORM geo | Prisma vs **Kysely/TypeORM** | Prisma tem suporte fraco a PostGIS; geo exige SQL bruto/builder espacial |
| Datum | WGS84 vs **SIRGAS 2000 (4674)** | SIRGAS 2000 é o datum oficial brasileiro, compatível com IBGE |

ADRs completos devem ser versionados em `docs/adr/` à medida que o projeto evolui.

---

## 7. Atributos de qualidade (requisitos não-funcionais)

| Atributo | Meta | Como atingimos |
|---|---|---|
| **Disponibilidade do trabalho de campo** | 100% offline | PWA + IndexedDB + outbox |
| **Desempenho do mapa** | < 1s para carregar camada | Vector tiles + simplificação de geometria |
| **Consumo de dados móveis** | mínimo | Sync delta, tiles pré-baixados, payloads enxutos |
| **Privacidade** | dado sensível protegido | Cripto em repouso/trânsito + RLS + anonimização |
| **Sustentabilidade financeira** | baixo custo recorrente | Pilha 100% open source, deploy em VPS único |
| **Acessibilidade** | WCAG 2.1 AA + baixo letramento | Ver [04 — UX/UI](04-ux-ui.md) |
| **Auditabilidade** | rastro completo | `log_auditoria` imutável de toda alteração |

---

[← Voltar ao índice](../README.md) · [Próximo: 02 — Modelagem de dados →](02-modelagem-de-dados.md)
