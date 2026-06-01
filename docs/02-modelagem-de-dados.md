# 02 — Modelagem de Dados

[← Voltar ao índice](../README.md)

Modelo de dados relacional-geoespacial (PostgreSQL + PostGIS). O DDL completo e executável está em [`database/schema.sql`](../database/schema.sql). Este documento explica o **modelo conceitual**, o **dicionário de entidades** e as **decisões de modelagem**.

---

## 1. Diagrama Entidade-Relacionamento (núcleo)

```mermaid
erDiagram
    COMUNIDADE ||--o{ FAMILIA : possui
    COMUNIDADE ||--o{ USUARIO : pertence
    COMUNIDADE ||--o{ OCORRENCIA : registra
    COMUNIDADE ||--o{ ALERTA : gera
    PERFIL ||--o{ USUARIO : define

    FAMILIA ||--|{ MEMBRO : compoe
    FAMILIA ||--|| DOMICILIO : habita
    FAMILIA ||--o{ OCORRENCIA : reporta

    MEMBRO ||--o{ MIGRACAO : protagoniza
    MEMBRO ||--o{ SAUDE_REGISTRO : possui

    TIPO_OCORRENCIA ||--o{ OCORRENCIA : classifica
    OCORRENCIA }o--o{ ACAO : "Problema→Ação (N:N)"
    USUARIO ||--o{ ACAO : responsavel
    USUARIO ||--o{ OCORRENCIA : valida

    REGRA_ALERTA ||--o{ ALERTA : dispara
    COMUNIDADE ||--o{ INDICADOR_SNAPSHOT : mede
    COMUNIDADE ||--o{ SCORE_REGIAO : pontua

    IBGE_MUNICIPIO ||--o{ IBGE_SETOR_CENSITARIO : contem
    IBGE_SETOR_CENSITARIO ||--o{ FAMILIA : "localiza (join espacial)"
    IBGE_SETOR_CENSITARIO ||--o{ OCORRENCIA : "localiza (join espacial)"

    USUARIO ||--o{ LOG_AUDITORIA : produz
    FAMILIA ||--o{ CONSENTIMENTO : autoriza
```

---

## 2. Domínios de entidades

O modelo organiza-se em **6 domínios**:

| Domínio | Entidades | Propósito |
|---|---|---|
| **Identidade & Governança** | `usuario`, `perfil`, `comunidade`, `consentimento`, `log_auditoria` | Quem acessa, com qual papel, com qual consentimento |
| **População** | `familia`, `membro`, `domicilio` | Diagnóstico social (módulos a, j) |
| **Problemas & Ações** | `tipo_ocorrencia`, `ocorrencia`, `acao`, `acao_ocorrencia` | Monitoramento e intervenção (módulos b, c) |
| **Mobilidade** | `migracao` | Migração/deslocamento (módulo h) |
| **Saúde** | `saude_registro` | Saúde básica (módulo j) |
| **Inteligência & Geo** | `indicador_snapshot`, `score_regiao`, `regra_alerta`, `alerta`, `evento_timeline`, `ibge_*` | Painéis, alertas, mapa, linha do tempo (e, f, g, i) |

---

## 3. Dicionário de dados (principais campos)

### 3.1 População

**`familia`** — unidade familiar (núcleo do diagnóstico)
| Campo | Tipo | Notas |
|---|---|---|
| `id` | uuid PK | |
| `comunidade_id` | uuid FK | tenant (RLS) |
| `codigo` | text | código interno legível |
| `responsavel_membro_id` | uuid FK→membro | responsável familiar |
| `num_membros` | int | derivável, mas materializado p/ desempenho |
| `renda_mensal_total` | numeric(10,2) | soma das rendas; sensível |
| `situacao_moradia` | enum | própria / cedida / alugada / ocupação |
| `localizacao` | `geometry(Point,4674)` | ponto do domicílio (SIRGAS 2000) |
| `setor_censitario_id` | text FK | **preenchido por join espacial** |
| `municipio_ibge` | char(7) FK | idem |
| `validado` | bool | validação por líder/agente |
| `criado_por`/`criado_em` | uuid/timestamptz | auditoria |

**`membro`** — pessoa
| Campo | Tipo | Notas |
|---|---|---|
| `id` | uuid PK | |
| `familia_id` | uuid FK | |
| `nome_cifrado` | bytea | **criptografado** (pgcrypto/KMS) |
| `cpf_hash` | bytea | hash p/ deduplicação; sem CPF em claro |
| `cpf_cifrado` | bytea | CPF criptografado p/ recuperação autorizada |
| `data_nascimento` | date | |
| `sexo` | enum | |
| `parentesco` | enum | responsável/cônjuge/filho(a)/... |
| `escolaridade` | enum | sem instrução → superior |
| `situacao_emprego` | enum | empregado formal/informal/desempregado/aposentado/estudante |
| `frequenta_escola` | bool | p/ indicador de evasão |

**`domicilio`** — condições de moradia e acesso a serviços
| Campo | Tipo | Notas |
|---|---|---|
| `acesso_agua` | enum | rede / poço / cisterna / carro-pipa / sem acesso |
| `acesso_energia` | enum | rede / gerador / solar / sem |
| `acesso_internet` | enum | fixa / móvel / sem |
| `esgotamento_sanitario` | enum | rede / fossa séptica / fossa rudimentar / céu aberto |
| `coleta_lixo` | enum | coletado / queimado / enterrado / céu aberto |
| `material_parede` | enum | alvenaria / madeira / taipa / ... |
| `num_comodos` | int | |

> Os enums de acesso a serviços são **deliberadamente compatíveis com as categorias do Censo IBGE**, permitindo comparar a comunidade com a linha de base oficial (ver [05](05-geo-ibge.md)).

### 3.2 Problemas & Ações

**`ocorrencia`** — problema local georreferenciado (módulo b)
| Campo | Tipo | Notas |
|---|---|---|
| `id` | uuid PK | |
| `comunidade_id` | uuid FK | |
| `familia_id` | uuid FK nullable | opcional (problema coletivo pode não ter família) |
| `tipo_id` | int FK→tipo_ocorrencia | |
| `descricao` | text | |
| `localizacao` | `geometry(Point,4674)` | lat/long obrigatórios |
| `setor_censitario_id` | text | join espacial |
| `data_ocorrencia` | date | |
| `frequencia` | enum | pontual / semanal / mensal / constante |
| `gravidade` | enum | **baixa / média / alta** |
| `status_validacao` | enum | pendente / validada / rejeitada |
| `registrado_por`/`validado_por` | uuid FK | módulo de validação |
| `fotos` | text[] | chaves no object storage |

**`tipo_ocorrencia`** — taxonomia configurável
- `categoria`: água, lixo/resíduos, saneamento, saúde, energia, mobilidade, educação, segurança...
- Permite adicionar novos tipos sem mudar schema.

**`acao`** — intervenção (módulo c, essencial)
| Campo | Tipo | Notas |
|---|---|---|
| `id` | uuid PK | |
| `titulo` / `descricao` | text | |
| `tipo` | enum | solicitação serviço público / obra / mutirão / encaminhamento / outro |
| `status` | enum | **pendente / em_andamento / resolvido / cancelado** |
| `responsavel_usuario_id` | uuid FK | quem conduz |
| `orgao_responsavel` | text | prefeitura, SUS, SAAE, etc. |
| `data_inicio` / `data_prevista` / `data_conclusao` | date | SLA e prazo |
| `resultado` | text | o que mudou |
| `custo` | numeric | opcional |

**`acao_ocorrencia`** — relação **N:N** (a chave do módulo essencial)
- Liga uma ou mais ocorrências a uma ou mais ações.
- Materializa a cadeia **Problema → Ação → Resultado**: dado uma ocorrência, sabe-se quais ações a atacaram e qual o desfecho; dada uma ação, sabe-se quais problemas resolveu.

```mermaid
flowchart LR
    O1[Ocorrência: falta de água setor 3] --> AO{{acao_ocorrencia}}
    O2[Ocorrência: falta de água setor 3 - recorrência] --> AO
    AO --> A1[Ação: ofício à prefeitura + carro-pipa]
    A1 -->|status| R1[Resultado: poço comunitário entregue]
```

### 3.3 Mobilidade — **`migracao`** (módulo h)
Detalhado em [07 — Monitoramento de migração](07-migracao.md). Campos-chave: `membro_id`, `tipo` (saída/entrada/retorno), `data`, `origem_geo`, `destino_municipio_ibge`, `destino_uf`, `destino_geo`, `motivo` (trabalho/estudo/saúde/infraestrutura/violência/outro).

### 3.4 Saúde — **`saude_registro`** (módulo j)
Campos: `membro_id` (nullable p/ registro coletivo), `cid_ou_descricao`, `categoria` (hídrica, respiratória, crônica...), `recorrente` (bool), `acesso_atendimento` (enum), `unidade_saude`, `data`, `localizacao`. Permite o cruzamento **infraestrutura × saúde** (ex.: doenças de veiculação hídrica vs. acesso a saneamento).

### 3.5 Inteligência & Geo
- **`indicador_snapshot`** — série temporal: `(comunidade_id, setor_id?, periodo, tipo_indicador, valor, calculado_em)`. Alimenta dashboard e linha do tempo.
- **`score_regiao`** — pontuação composta por área (setor ou célula H3): scores parciais + `score_total` + `geom`. Base do mapa de urgência.
- **`regra_alerta`** / **`alerta`** — motor de alertas (ver [06](06-inteligencia-alertas.md)).
- **`evento_timeline`** — eventos históricos unificados (ocorrência, ação, melhoria, marco) para a linha do tempo (módulo i).
- **`ibge_municipio`**, **`ibge_setor_censitario`**, **`ibge_uf`** — malha territorial oficial (ver [05](05-geo-ibge.md)).

### 3.6 Governança & LGPD
- **`usuario`**, **`perfil`** — RBAC; `perfil.permissoes` em JSONB.
- **`consentimento`** — base legal e finalidade do tratamento por família/membro; suporta revogação.
- **`log_auditoria`** — append-only: `(usuario, acao, entidade, entidade_id, dados_antes, dados_depois, ip, criado_em)`.

---

## 4. Decisões de modelagem

1. **UUID como PK** em entidades operacionais → IDs gerados no cliente offline sem colisão na sincronização.
2. **Geometria SIRGAS 2000 (SRID 4674)** em todas as colunas geográficas → compatível com IBGE; reprojeta-se para 3857 só ao servir tiles web.
3. **Setor/município preenchidos por join espacial**, não digitados → confiabilidade e consistência com a malha oficial.
4. **Campos sensíveis criptografados em coluna** (`bytea`), com `cpf_hash` separado para deduplicação sem expor o número.
5. **N:N entre ocorrência e ação** → reflete a realidade (uma obra resolve vários problemas; um problema exige várias ações).
6. **Enums alinhados ao Censo** → permite *benchmarking* contra dados oficiais.
7. **Snapshots de indicadores materializados** → dashboards rápidos e linha do tempo histórica sem recomputar tudo a cada leitura.
8. **`num_membros`/`renda` materializados** com triggers de recálculo → leitura barata; integridade via trigger.
9. **Soft-delete + auditoria** em entidades pessoais → atende direito de eliminação da LGPD sem perder rastro legal (anonimização em vez de DELETE físico quando exigido por base legal).

---

## 5. Estratégia de índices

| Índice | Tipo | Onde | Para quê |
|---|---|---|---|
| GIST em `localizacao`, `geom`, `territorio` | espacial | todas as colunas geométricas | joins espaciais, bbox, tiles |
| btree em todas as FKs | btree | `comunidade_id`, `familia_id`, `tipo_id`... | joins relacionais e RLS |
| parcial em `acao(status)` | btree parcial | `WHERE status IN ('pendente','em_andamento')` | kanban de ações abertas |
| parcial em `ocorrencia(status_validacao)` | btree parcial | `WHERE status_validacao='pendente'` | fila de validação |
| composto `(comunidade_id, tipo_indicador, periodo)` | btree | `indicador_snapshot` | séries do dashboard |
| `(tipo_id, data_ocorrencia)` + GIST | misto | `ocorrencia` | janelas espaço-temporais de alerta |
| `cpf_hash` | btree único parcial | `membro` | deduplicação |

---

## 6. Integridade e qualidade de dados

- **Constraints** de domínio via `CHECK` e tipos `enum`.
- **Coordenadas obrigatórias** em `ocorrencia` (não há ocorrência sem onde).
- **Validação por pares**: ocorrência nasce `pendente` e só conta para indicadores oficiais após validação por líder/agente — controle de qualidade social.
- **Triggers** mantêm `num_membros`, `renda_mensal_total` e `setor_censitario_id` coerentes.
- **`updated_at` automático** via trigger para sincronização delta.

---

[← Anterior: 01 — Arquitetura](01-arquitetura.md) · [Próximo: 03 — APIs →](03-apis.md)
