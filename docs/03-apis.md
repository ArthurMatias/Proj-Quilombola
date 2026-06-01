# 03 — Estrutura de APIs

[← Voltar ao índice](../README.md)

API **REST/JSON** versionada (`/api/v1`), servida pelo NestJS. Convenções: substantivos no plural, status HTTP semânticos, paginação por cursor, filtros por query string, geometria em **GeoJSON** (entrada/saída) e **MVT** (camadas de mapa).

---

## 1. Autenticação e autorização

### Fluxo de autenticação (JWT + refresh)
```mermaid
sequenceDiagram
    participant C as Cliente PWA
    participant API
    C->>API: POST /api/v1/auth/login {email, senha}
    API-->>C: {access_token (15min), refresh_token (30d)}
    C->>API: GET /api/v1/... (Authorization: Bearer access_token)
    Note over C,API: access expira
    C->>API: POST /api/v1/auth/refresh {refresh_token}
    API-->>C: novo access_token
```

| Endpoint | Descrição |
|---|---|
| `POST /auth/login` | Autentica, retorna access + refresh token |
| `POST /auth/refresh` | Renova o access token |
| `POST /auth/logout` | Revoga o refresh token |
| `GET /auth/me` | Dados do usuário e permissões efetivas |

### RBAC — matriz de permissões por perfil
| Recurso / Ação | Admin | Agente | Líder | Morador |
|---|:--:|:--:|:--:|:--:|
| Cadastrar/editar família | ✅ | ✅ | ✅ | — |
| Registrar ocorrência | ✅ | ✅ | ✅ | ✅ |
| **Validar** ocorrência | ✅ | — | ✅ | — |
| Criar/gerir ação | ✅ | ✅ | ✅ | — |
| Ver dados sensíveis (CPF/nome em claro) | ✅ | parcial¹ | parcial¹ | — |
| Dashboard/indicadores | ✅ | ✅ | ✅ | resumo |
| Gerir usuários e regras de alerta | ✅ | — | — | — |
| Exportar relatórios | ✅ | — | ✅ | — |
| Acompanhar status das **próprias** solicitações | ✅ | ✅ | ✅ | ✅ |

¹ *Acesso a dado sensível é logado em `log_auditoria` (ação `READ_SENSIVEL`) e limitado ao escopo da comunidade.*

A autorização combina **RBAC na aplicação** (guards NestJS) com **RLS no banco** (isolamento por comunidade) — defesa em profundidade.

---

## 2. Endpoints por recurso

### Famílias / Membros / Domicílios (módulo a)
```
GET    /familias?bbox=&setor=&validado=&cursor=        # lista (paginada, filtros geo)
POST   /familias                                       # cria (aceita localizacao GeoJSON)
GET    /familias/:id                                   # detalhe (+ membros, domicílio)
PATCH  /familias/:id
DELETE /familias/:id                                   # soft-delete (anonimização LGPD)
GET    /familias/:id/membros
POST   /familias/:id/membros
PATCH  /membros/:id
PUT    /familias/:id/domicilio
```

### Ocorrências (módulo b)
```
GET    /ocorrencias?tipo=&gravidade=&status=&bbox=&desde=&ate=&cursor=
POST   /ocorrencias                                    # registro rápido (lat/long obrigatórios)
GET    /ocorrencias/:id
PATCH  /ocorrencias/:id
POST   /ocorrencias/:id/validar  {decisao: validada|rejeitada, nota}   # apenas Líder/Admin
GET    /tipos-ocorrencia
```

### Ações / Intervenções (módulo c — essencial)
```
GET    /acoes?status=&responsavel=&orgao=&cursor=
POST   /acoes                {ocorrencia_ids:[...], ...}   # já vincula problemas
GET    /acoes/:id                                          # inclui ocorrências e resultado
PATCH  /acoes/:id            {status, resultado, ...}      # transição de status
POST   /acoes/:id/ocorrencias {ocorrencia_id}              # vincula problema (N:N)
GET    /ocorrencias/:id/acoes                              # cadeia Problema→Ação
```

### Migração (módulo h)
```
GET    /migracoes?tipo=&motivo=&destino_uf=&desde=&ate=
POST   /migracoes
GET    /migracoes/fluxo                                 # agregado origem→destino p/ mapa (ver doc 07)
GET    /migracoes/indicadores                           # taxa de migração, principais destinos
```

### Saúde (módulo j)
```
GET    /saude?categoria=&recorrente=&cursor=
POST   /saude
GET    /saude/cruzamento-infraestrutura                 # saúde x saneamento/água (ver doc 06)
```

### Indicadores e Dashboard (módulo e)
```
GET    /indicadores?tipo=&desde=&ate=&setor=            # série temporal
GET    /indicadores/dashboard                           # painel consolidado (tempo real)
GET    /indicadores/regioes-criticas                    # ranking de regiões por score
GET    /timeline?desde=&ate=&tipo=                      # linha do tempo (módulo i)
```

### Alertas (módulo f)
```
GET    /alertas?status=&severidade=
POST   /alertas/:id/reconhecer
POST   /alertas/:id/resolver
GET    /regras-alerta            # Admin
POST   /regras-alerta            # Admin (DSL de condição)
PATCH  /regras-alerta/:id
```

### Geo / Mapa (módulo g)
```
GET    /geo/tiles/{camada}/{z}/{x}/{y}.mvt   # vector tiles (familias, ocorrencias, setores, score)
GET    /geo/heatmap?tipo=&desde=&ate=        # GeoJSON/densidade p/ heatmap
GET    /geo/malha/municipios?uf=             # contorno de municípios (simplificado)
GET    /geo/malha/setores?municipio=         # setores censitários
```

### Relatórios e Integração (seções 4 do escopo)
```
POST   /relatorios/export   {formato: pdf|xlsx, escopo, anonimizar:true}
GET    /relatorios/:id/download
GET    /integracao/indicadores-publicos      # payload compatível com órgãos (anonimizado)
```

### Governança
```
GET/POST/PATCH  /usuarios
GET             /perfis
GET             /auditoria?entidade=&usuario=&desde=     # Admin
GET/POST        /consentimentos
```

---

## 3. Endpoint de sincronização (offline-first)

O coração da operação em campo. Detalhe completo em [08 — Offline e sincronização](08-offline-sync.md).

```
POST /api/v1/sync
{
  "ultima_sincronizacao": "2026-05-30T10:00:00Z",
  "operacoes": [
    { "op_id":"<uuid-cliente>", "entidade":"familia", "tipo":"create",
      "dados": { "id":"<uuid-cliente>", "localizacao": {"type":"Point","coordinates":[-38.5,-12.9]}, ... } },
    { "op_id":"<uuid-cliente>", "entidade":"ocorrencia", "tipo":"create", "dados": { ... } }
  ]
}
```
Resposta:
```json
{
  "aplicadas": ["<op_id>", "..."],
  "conflitos": [ { "op_id":"...", "motivo":"versao_desatualizada", "registro_servidor": { ... } } ],
  "mudancas_servidor": [ { "entidade":"acao", "tipo":"update", "dados": { ... } } ],
  "servidor_timestamp": "2026-06-01T09:00:00Z"
}
```

- **IDs UUID gerados no cliente** evitam colisão (ver modelagem).
- **Idempotência** via `op_id` — reenvio seguro após queda de conexão.
- Sincronização **bidirecional delta**: cliente envia o que mudou desde `ultima_sincronizacao`; servidor devolve mudanças relevantes (ex.: status de uma ação que o morador acompanha).

---

## 4. Convenções da API

**Paginação por cursor** (estável em dados que mudam):
```
GET /ocorrencias?cursor=eyJpZCI6...&limit=50
→ { "dados": [...], "proximo_cursor": "eyJpZCI6...", "tem_mais": true }
```

**Filtro geográfico por bbox** (em todos os recursos com geometria):
```
GET /ocorrencias?bbox=-38.6,-13.0,-38.4,-12.8   # minLon,minLat,maxLon,maxLat
```

**Geometria em GeoJSON** na entrada e saída de recursos:
```json
{ "localizacao": { "type": "Point", "coordinates": [-38.5014, -12.9714] } }
```
Internamente convertida com `ST_GeomFromGeoJSON(...)` e fixada em SRID 4674.

**Erros padronizados** (RFC 7807 — Problem Details):
```json
{ "type":"/erros/validacao", "title":"Dados inválidos",
  "status":422, "detail":"localizacao é obrigatória", "campo":"localizacao" }
```

**Idempotência** em escrita sensível: header `Idempotency-Key`.

---

## 5. Padrão de implementação geoespacial (NestJS + PostGIS)

PostGIS exige SQL para operações espaciais. Exemplo de consulta de tiles e de inserção:

```typescript
// Vector tile (MVT) gerado direto no Postgres — alto desempenho
async tileOcorrencias(z: number, x: number, y: number): Promise<Buffer> {
  const sql = `
    WITH bounds AS (SELECT ST_TileEnvelope($1,$2,$3) AS env)
    SELECT ST_AsMVT(t, 'ocorrencias') FROM (
      SELECT o.id, o.gravidade, o.tipo_id,
             ST_AsMVTGeom(ST_Transform(o.localizacao, 3857),
                          (SELECT env FROM bounds)) AS geom
      FROM ocorrencia o
      WHERE o.status_validacao = 'validada'
        AND ST_Transform(o.localizacao,3857) && (SELECT env FROM bounds)
    ) t WHERE t.geom IS NOT NULL;`;
  const { rows } = await this.db.query(sql, [z, x, y]);
  return rows[0].st_asmvt;
}

// Inserir ocorrência com GeoJSON
async criar(dto: CriarOcorrenciaDto, userId: string) {
  return this.db.query(`
    INSERT INTO ocorrencia (comunidade_id, tipo_id, descricao, localizacao,
                            data_ocorrencia, frequencia, gravidade, registrado_por)
    VALUES ($1,$2,$3, ST_SetSRID(ST_GeomFromGeoJSON($4),4674), $5,$6,$7,$8)
    RETURNING id`,
    [dto.comunidadeId, dto.tipoId, dto.descricao, JSON.stringify(dto.localizacao),
     dto.data, dto.frequencia, dto.gravidade, userId]);
}
```

> Recomenda-se **pg_tileserv** para servir os tiles MVT diretamente do PostGIS quando a lógica de filtro for simples, e endpoints NestJS customizados quando houver regras (ex.: só ocorrências validadas, RLS por usuário).

---

## 6. Documentação e contrato

- **OpenAPI 3.1** gerado automaticamente via `@nestjs/swagger` → `/api/docs`.
- **DTOs validados** com `class-validator` (entrada) e serializados com `class-transformer` (saída, removendo campos sensíveis por perfil).
- Versionamento por URL (`/api/v1`) para evolução sem quebra.

---

[← Anterior: 02 — Modelagem de dados](02-modelagem-de-dados.md) · [Próximo: 04 — UX/UI →](04-ux-ui.md)
