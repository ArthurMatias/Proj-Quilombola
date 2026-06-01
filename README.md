# Sistema de Diagnóstico, Gestão e Monitoramento Comunitário Quilombola

> Plataforma digital de **diagnóstico social, gestão de ações, infraestrutura e mobilidade populacional**, baseada em dados geográficos (malha IBGE / SIRGAS 2000) e indicadores sociais — desenhada com governança e soberania de dados pela própria comunidade.

**Nome de trabalho:** `Raízes` — Sistema de Monitoramento e Gestão Territorial Quilombola
**Status:** Proposta de arquitetura (v1.0)
**Data:** Junho/2026

---

## 1. O problema e a proposta de valor

Comunidades quilombolas convivem com **invisibilidade estatística** (sub-representação em registros oficiais), **deficiências estruturais crônicas** (água, saneamento, energia, conectividade) e **evasão populacional** por falta de oportunidades. Decisões públicas chegam tarde porque faltam dados georreferenciados, atualizados e confiáveis sob controle da comunidade.

O `Raízes` resolve isso com uma plataforma que:

| Objetivo | Como o sistema entrega |
|---|---|
| Monitorar condições de vida | Cadastro de famílias + domicílios + indicadores em painel |
| Identificar deficiências estruturais | Registro georreferenciado de ocorrências + heatmap + score |
| Gerenciar ações/intervenções | Módulo Problema → Ação → Resultado com status e responsável |
| Acompanhar evolução socioeconômica | Linha do tempo + séries históricas de indicadores |
| Mapear deslocamento/migração | Módulo de migração com fluxo origem-destino no mapa |
| Apoiar decisão de lideranças e poder público | Dashboards, alertas inteligentes e exportação para órgãos |

**Diferencial central:** os dados pertencem e são governados pela comunidade (soberania de dados de povos e comunidades tradicionais). O sistema é uma ferramenta de **incidência política (advocacy)**, não de vigilância.

---

## 2. Princípios de projeto

1. **Offline-first** — funciona sem internet em campo; sincroniza quando há sinal. Conectividade rural é a restrição #1.
2. **Soberania de dados comunitária** — a comunidade decide o que é coletado, quem acessa e o que é público (princípios CARE).
3. **Acessibilidade radical** — pensado para baixo letramento digital, dispositivos modestos e baixo consumo de dados.
4. **Open source / baixo custo** — pilha 100% aberta (PostgreSQL/PostGIS, MapLibre, dados abertos IBGE) para sustentabilidade financeira.
5. **Interoperável com políticas públicas** — alinhado a CadÚnico, e-SUS APS, Fundação Cultural Palmares e INCRA.
6. **LGPD por design** — dado étnico-racial é dado *sensível*; proteção reforçada e minimização desde a coleta.

---

## 3. Visão de arquitetura (resumo)

```mermaid
flowchart TB
    subgraph Campo["📱 Campo (Offline-first PWA)"]
        AC[Agente Comunitário]
        MO[Morador]
        LI[Líder Local]
    end
    subgraph Cliente["Cliente Web/PWA — Next.js + MapLibre"]
        UI[App Shell + IndexedDB + Outbox]
        TILES[(Tiles offline PMTiles)]
    end
    subgraph Backend["Backend — NestJS"]
        API[API REST/JSON + Auth RBAC]
        SYNC[Serviço de Sincronização]
        JOBS[Jobs: indicadores, score, alertas]
        TILESRV[Servidor de Vector Tiles - pg_tileserv]
    end
    subgraph Dados["Dados — PostgreSQL 16 + PostGIS"]
        PG[(Tabelas operacionais)]
        GEO[(Malha IBGE / SIRGAS 2000)]
        SNAP[(Snapshots de indicadores)]
    end
    subgraph Externo["Integrações"]
        IBGE[IBGE: malhas + Censo]
        GOV[CadÚnico / e-SUS / Palmares / INCRA]
    end

    AC & MO & LI --> UI
    UI <--> TILES
    UI <-->|sync delta| SYNC
    SYNC --> API
    API --> PG
    JOBS --> PG & SNAP
    TILESRV --> GEO & PG
    UI -->|camadas mapa| TILESRV
    IBGE --> GEO
    API <-->|exportação/APIs| GOV
```

Detalhes completos em [docs/01-arquitetura.md](docs/01-arquitetura.md).

---

## 4. Pilha tecnológica

| Camada | Escolha | Justificativa |
|---|---|---|
| Front-end | **Next.js 15 (App Router) + React + TypeScript** | SSR/PWA, ecossistema maduro, offline com service worker |
| Mapas | **MapLibre GL JS** (+ Leaflet como fallback leve) | Open source, sem custo de token (vs. Mapbox), vector tiles e offline |
| Tiles offline | **PMTiles** | Arquivo único, range-requests, ideal para mapa offline do território |
| Back-end | **NestJS (Node.js + TypeScript)** | Modular, DI, RBAC, fácil para equipes; Express por baixo |
| Banco | **PostgreSQL 16 + PostGIS 3.4** | Consultas geoespaciais nativas, RLS, maduro e gratuito |
| Geo serving | **pg_tileserv / Martin** | Vector tiles (MVT) direto do PostGIS |
| Filas/Jobs | **pg-boss** (Postgres) ou **BullMQ** (Redis) | pg-boss evita infra extra; BullMQ se Redis disponível |
| Dados geográficos | **Malha territorial IBGE + Censo 2022** (GeoJSON/Shapefile) | Base oficial; SRID 4674 (SIRGAS 2000) |
| Auth | **JWT + refresh tokens + RBAC + RLS** | Controle por perfil e por comunidade |
| Deploy | **Docker Compose** (VPS modesto / nuvem gov) | Baixo custo, auto-hospedável, simples de manter |

> Nota de engenharia: consultas PostGIS frequentemente exigem SQL bruto. Recomenda-se **Kysely** ou **TypeORM (spatial)** em vez de Prisma para a camada geoespacial. Veja [docs/03-apis.md](docs/03-apis.md).

---

## 5. Mapa dos documentos (entregáveis)

| # | Documento | Entregável solicitado |
|---|---|---|
| 01 | [Arquitetura do sistema](docs/01-arquitetura.md) | Arquitetura completa, fluxo de dados, topologia de deploy |
| 02 | [Modelagem de dados](docs/02-modelagem-de-dados.md) | Modelagem do banco (ER, dicionário, índices) |
| 03 | [Estrutura de APIs](docs/03-apis.md) | Estrutura de APIs (REST, auth, geoespacial, exemplos) |
| 04 | [UX/UI](docs/04-ux-ui.md) | Sugestão de UX/UI (personas, telas, acessibilidade) |
| 05 | [Geodados e malha IBGE](docs/05-geo-ibge.md) | Estratégia de uso da malha IBGE + mapa + heatmap |
| 06 | [Inteligência e alertas](docs/06-inteligencia-alertas.md) | Score por região, índice de vulnerabilidade, alertas, painel |
| 07 | [Monitoramento de migração](docs/07-migracao.md) | Implementação do monitoramento de migração |
| 08 | [Offline e sincronização](docs/08-offline-sync.md) | Estratégia offline |
| 09 | [Segurança e LGPD](docs/09-seguranca-lgpd.md) | Estratégia de segurança (LGPD) + soberania de dados |
| 10 | [Desafios, soluções e roadmap](docs/10-desafios-roadmap.md) | Principais desafios e soluções + roadmap |
| — | [`database/schema.sql`](database/schema.sql) | DDL PostGIS completo e executável |

---

## 6. Módulos funcionais (cobertura do escopo)

- ✅ **a) Cadastro de famílias** — famílias, membros, domicílios, renda, escolaridade, emprego, acesso a serviços
- ✅ **b) Monitoramento de problemas** — ocorrências georreferenciadas (data, frequência, gravidade)
- ✅ **c) Ações e intervenções** *(essencial)* — relação Problema → Ação → Resultado, status, responsável
- ✅ **d) Governança e usuários** — perfis (Admin, Agente, Líder, Morador), validação, histórico de decisões
- ✅ **e) Painel de indicadores** — % sem água, IVS, desemprego, regiões críticas, tempo real
- ✅ **f) Alertas inteligentes** — motor de regras por frequência/gravidade + priorização
- ✅ **g) Mapa geográfico** *(essencial)* — malha IBGE, camadas, heatmap
- ✅ **h) Monitoramento de migração** — saída de moradores, destino, motivo, fluxo no mapa
- ✅ **i) Linha do tempo** — evolução histórica de problemas, ações e melhorias
- ✅ **j) Saúde básica** *(diferencial)* — doenças recorrentes, acesso, cruzamento infraestrutura × saúde
- ✅ **l) Engajamento comunitário** — interface simples, registro rápido, feedback de status

---

## 7. Como executar a base de dados (referência rápida)

```bash
# Subir Postgres + PostGIS via Docker
docker run -d --name raizes-db -e POSTGRES_PASSWORD=segredo \
  -p 5432:5432 postgis/postgis:16-3.4

# Aplicar o schema
psql postgresql://postgres:segredo@localhost:5432/postgres -f database/schema.sql

# Importar a malha IBGE (exemplo: setores censitários de uma UF)
ogr2ogr -f PostgreSQL PG:"dbname=postgres user=postgres" \
  setores_BA.shp -nln ibge_setor_censitario -t_srs EPSG:4674 -append
```

Passo a passo completo de ingestão IBGE em [docs/05-geo-ibge.md](docs/05-geo-ibge.md).

---

## 8. Premissas e decisões em aberto

- **Premissa:** uma comunidade-piloto em uma UF específica; o modelo é multicomunidade (multi-tenant por `comunidade_id` + RLS) para escalar.
- **Premissa:** equipe pequena (1–3 devs) e orçamento de ONG/edital → pilha barata e autossustentável.
- **Decisão em aberto:** se haverá app nativo (futuro) além do PWA; recomenda-se PWA primeiro.
- **Decisão em aberto:** língua/identidade visual co-desenhadas com a comunidade (não definir top-down).
- **Recomendação legal:** elaborar **RIPD/DPIA** antes do go-live, dada a presença de dado sensível e população vulnerável.

> Estas premissas não bloqueiam a proposta; estão sinalizadas para validação com a comunidade e o poder público.
