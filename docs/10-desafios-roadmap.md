# 10 — Desafios, Soluções e Roadmap

[← Voltar ao índice](../README.md)

Cobre os principais desafios e soluções, a integração com políticas públicas (seção 4 do escopo) e um roadmap de implantação realista.

---

## 1. Principais desafios e soluções

| # | Desafio | Risco | Solução adotada |
|---|---|---|---|
| 1 | **Conectividade rural intermitente** | Sistema inutilizável em campo | **Offline-first** (PWA + IndexedDB + outbox + PMTiles) — ver [08](08-offline-sync.md) |
| 2 | **Baixo letramento digital** | Baixa adoção, dados ruins | UX radicalmente simples, ícones+voz, agente como ponte, co-design — ver [04](04-ux-ui.md) |
| 3 | **Confiança e soberania de dados** | Rejeição, sensação de vigilância | Governança comunitária, dados pertencem à comunidade, transparência (princípios CARE) — ver [09](09-seguranca-lgpd.md) |
| 4 | **Dado sensível + população vulnerável** | Risco legal e de dano | LGPD by design, cripto, anonimização, RIPD/DPIA — ver [09](09-seguranca-lgpd.md) |
| 5 | **Sustentabilidade financeira** | Projeto morre após o piloto | Pilha 100% open source, deploy barato (VPS único), parcerias e editais |
| 6 | **Qualidade dos dados** | Decisões sobre dados errados | Validação por pares (líder/agente), campos mínimos obrigatórios, validação geográfica automática |
| 7 | **Dispositivos modestos / energia** | App não roda | PWA leve, Android antigo, baixo consumo de dados e bateria |
| 8 | **Sensibilidade cultural** | Apropriação, desrespeito | Co-criação de identidade, vocabulário e prioridades com a comunidade |
| 9 | **Continuidade institucional** | Troca de gestão municipal interrompe uso | Dado sob controle da comunidade (não da prefeitura), exportável e portável |
| 10 | **Interoperabilidade com o poder público** | Dados não "falam" com sistemas oficiais | Enums alinhados ao Censo, exportação padronizada, APIs gov — abaixo |

### Detalhamento das soluções não-óbvias

**Sustentabilidade (desafio 5):** o custo recorrente é minimizado por escolhas de arquitetura (PostgreSQL/PostGIS, MapLibre, dados abertos IBGE, deploy em VPS único — ver [01](01-arquitetura.md)). O modelo de manutenção combina: (a) parceria com **universidades** (extensão/pesquisa), (b) **editais** de inovação social e fomento, (c) apoio do **município/estado** como usuário-beneficiário, (d) código **open source** para reduzir lock-in e atrair colaboração.

**Qualidade dos dados (desafio 6):** a **validação por pares** é tanto técnica quanto social — a ocorrência só conta para indicadores oficiais após confirmação da liderança, o que também reforça a governança comunitária. A atribuição automática de setor/município por GPS elimina erro de digitação geográfica.

**Confiança (desafio 3):** a maior ameaça não é técnica, é a desconfiança de que o sistema vire instrumento de vigilância ou de extração de dados. A resposta é estrutural: **a comunidade governa os próprios dados**, vê os próprios indicadores e decide compartilhamentos. O sistema é ferramenta de **incidência da comunidade**, não sobre ela.

---

## 2. Integração com políticas públicas (seção 4 do escopo)

```mermaid
flowchart LR
    SIST[Raízes] -->|exporta PDF/Excel anonimizado| GESTOR[Secretarias municipais/estaduais]
    SIST -->|indicadores padronizados| ORGAOS[Órgãos de planejamento]
    SIST <-.->|interoperar| CAD[CadÚnico - MDS]
    SIST <-.->|interoperar| ESUS[e-SUS APS - saúde]
    SIST <-.->|certificação| PALMARES[Fundação Cultural Palmares]
    SIST <-.->|território| INCRA[INCRA - titulação]
```

| Órgão/sistema | Relação | Forma |
|---|---|---|
| **Exportação de relatórios** | Levar evidência a reuniões e ofícios | PDF/Excel, com mapas e indicadores, **anonimizados** |
| **CadÚnico (MDS)** | Famílias muitas vezes já cadastradas | Alinhamento de campos; futura conferência/importação mediante base legal |
| **e-SUS APS (SUS)** | Agente comunitário de saúde, atendimento | Campos de saúde compatíveis; futura troca de indicadores |
| **Fundação Cultural Palmares** | Certificação da comunidade quilombola | Campo de certificação; subsídio a processos |
| **INCRA** | Titulação territorial | Geometria do território; subsídio a processos de regularização |
| **Indicadores compatíveis** | "Falar a língua" do poder público | IVS, % sem água/saneamento alinhados a metodologias IBGE/IPEA |

**Estratégia de integração:** começar pela **exportação padronizada** (baixo acoplamento, alto valor imediato) e evoluir para **APIs governamentais** quando houver base legal e acordo de governança. Toda troca externa passa por anonimização e decisão da comunidade.

---

## 3. Roadmap de implantação

```mermaid
gantt
    title Roadmap (faseado)
    dateFormat YYYY-MM
    section Fase 0 — Co-design
    Oficinas com a comunidade e governança de dados   :2026-07, 2M
    RIPD/DPIA e termos de consentimento                :2026-08, 1M
    section Fase 1 — MVP
    Cadastro de famílias + ocorrências (offline)       :2026-09, 3M
    Mapa IBGE + atribuição espacial                    :2026-10, 2M
    section Fase 2 — Gestão
    Módulo de ações (Problema→Ação→Resultado)          :2026-12, 2M
    Dashboard + indicadores + validação                :2027-01, 2M
    section Fase 3 — Inteligência
    Score por região + alertas + mapa de urgência      :2027-03, 2M
    Migração + linha do tempo + saúde                  :2027-04, 2M
    section Fase 4 — Integração
    Exportação + APIs gov + escala multicomunidade     :2027-06, 3M
```

### Escopo por fase

- **Fase 0 — Co-design (não pular):** oficinas participativas, acordo de governança de dados, identidade visual, RIPD/DPIA, termos de consentimento. **Sem isto, o resto não tem legitimidade.**
- **Fase 1 — MVP de diagnóstico:** cadastro de famílias e ocorrências offline + mapa IBGE. Já gera valor: a comunidade passa a ter seus próprios dados.
- **Fase 2 — Gestão de ações:** o ciclo Problema→Ação→Resultado, validação e dashboard. Aqui o sistema vira ferramenta de gestão e incidência.
- **Fase 3 — Inteligência:** score, alertas, mapa de urgência, migração, linha do tempo, saúde. Priorização e diferenciais.
- **Fase 4 — Integração e escala:** exportação para órgãos, APIs governamentais, expansão para outras comunidades (multi-tenant).

---

## 4. Métricas de sucesso

| Dimensão | Métrica |
|---|---|
| Adoção | nº de famílias cadastradas, ocorrências/mês, agentes ativos |
| Resolução | % de ocorrências que viram ação; tempo médio Problema→Resolvido |
| Impacto | melhoria de indicadores (água, saneamento) ao longo do tempo |
| Incidência | nº de demandas levadas ao poder público com dados do sistema |
| Confiança | engajamento de moradores; satisfação medida em oficinas |
| Retenção | saldo migratório ao longo do tempo |

---

## 5. Resumo executivo da proposta

O **Raízes** entrega um sistema **offline-first, geoespacial e governado pela comunidade** que transforma a realidade quilombola em **dados acionáveis** — do cadastro de famílias ao mapa de urgência, da gestão de ações ao monitoramento de migração. Apoia-se em pilha **aberta e barata** (PostgreSQL/PostGIS, MapLibre, NestJS, Next.js, dados IBGE), respeita a **LGPD e a soberania de dados** da comunidade, e foi desenhado para **funcionar onde não há sinal** e para **ser usado por quem tem pouco contato com tecnologia**.

Mais do que software, é uma ferramenta de **incidência política**: dá à comunidade a prova objetiva de suas necessidades e o instrumento para cobrar — e acompanhar — respostas do poder público.

---

[← Anterior: 09 — Segurança e LGPD](09-seguranca-lgpd.md) · [Voltar ao índice](../README.md)
