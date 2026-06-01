# 06 — Inteligência, Indicadores e Alertas

[← Voltar ao índice](../README.md)

Cobre o painel de indicadores (módulo e), os alertas inteligentes (módulo f) e o **score de vulnerabilidade por região** que gera o **mapa de urgência** (seção 6 do escopo). A abordagem é **transparente e auditável** — regras explícitas e índices documentados, não "caixa-preta".

---

## 1. Indicadores do painel (módulo e)

Indicadores calculados por jobs agendados e materializados em `indicador_snapshot` (séries históricas → também alimentam a linha do tempo):

| Indicador | Fórmula | Tempo real |
|---|---|---|
| **% famílias sem água** | domicílios `acesso_agua='sem_acesso'` ÷ total | ✅ |
| **Taxa de desemprego** | membros aptos `desempregado` ÷ força de trabalho | ✅ |
| **% sem saneamento** | esgotamento em `vala/sem_solução` ÷ total | ✅ |
| **% sem coleta de lixo** | `coleta_lixo` em `ceu_aberto/queimado/enterrado` ÷ total | ✅ |
| **Renda per capita média** | Σ renda ÷ Σ membros | ✅ |
| **Taxa de evasão escolar** | crianças/jovens não frequentando ÷ em idade escolar | ✅ |
| **Taxa de migração** | saídas no período ÷ população (ver [07](07-migracao.md)) | ✅ |
| **IVS — Índice de Vulnerabilidade Social** | índice composto (abaixo) | recalculado |

Cada cartão do painel mostra **valor + tendência + comparação com o Censo** (ver [05](05-geo-ibge.md)).

---

## 2. Índice de Vulnerabilidade Social (IVS)

Índice composto **0–1** (quanto maior, mais vulnerável), inspirado na metodologia do **IVS do IPEA** e nos indicadores do IBGE, adaptado à realidade quilombola. Combina três dimensões:

```
IVS = w1 · D_infraestrutura + w2 · D_renda + w3 · D_capital_humano
```

| Dimensão | Componentes normalizados (0–1) | Peso sugerido |
|---|---|---|
| **D_infraestrutura** | sem água, sem saneamento, sem coleta de lixo, sem energia | 0,40 |
| **D_renda / trabalho** | renda per capita abaixo de linha de pobreza, desemprego, informalidade | 0,35 |
| **D_capital humano** | baixa escolaridade, evasão escolar, acesso a saúde | 0,25 |

Cada componente é **normalizado** (min-max ou contra a linha de base do Censo), agregado por dimensão e combinado pelos pesos. **Os pesos são parâmetros configuráveis** e devem ser validados com a comunidade e especialistas — transparência metodológica é parte do projeto.

> O IVS é calculado por **comunidade** e por **setor censitário**, permitindo ver desigualdade interna.

---

## 3. Score por região e mapa de urgência

O **score por região** (`score_regiao`) prioriza territorialmente onde agir. Calculado por setor (ou célula H3), de **0 a 100** (maior = mais crítico):

```
score_total = 0,30·score_infraestrutura
            + 0,25·score_renda
            + 0,20·score_saude
            + 0,25·score_ocorrencias
```

- **score_infraestrutura, score_renda, score_saude** derivam das dimensões do IVS, reescaladas 0–100.
- **score_ocorrencias** pondera **frequência × gravidade × recência** das ocorrências validadas naquela área:

```sql
-- componente de ocorrências por setor (decaimento temporal de 90 dias)
SELECT s.codigo_setor,
  sum(
    (CASE o.gravidade WHEN 'alta' THEN 3 WHEN 'media' THEN 2 ELSE 1 END)
    * exp(-EXTRACT(day FROM now()-o.data_ocorrencia)/90.0)
  ) AS peso_ocorrencias
FROM ibge_setor_censitario s
JOIN ocorrencia o ON ST_Contains(s.geom, o.localizacao)
WHERE o.status_validacao='validada'
GROUP BY s.codigo_setor;
```

O resultado é renderizado como **coropleto** no mapa — o **mapa de urgência** que orienta lideranças e gestores sobre onde concentrar recursos.

```mermaid
flowchart LR
    I[Infraestrutura] --> SC((score_total))
    R[Renda] --> SC
    H[Saúde] --> SC
    O[Ocorrências freq×grav×recência] --> SC
    SC --> MAP[Mapa de urgência - coropleto]
    SC --> RANK[Ranking de regiões críticas]
    SC --> PRIOR[Priorização de ações]
```

---

## 4. Alertas inteligentes (módulo f)

**Motor de regras configurável** (`regra_alerta`), avaliado por jobs (agendado + orientado a evento). É um *rules engine* explícito — escolha deliberada sobre "IA opaca", pela necessidade de **auditabilidade e confiança**.

### Estrutura de uma regra (DSL em JSONB)
```json
{
  "nome": "Surto de falta de água",
  "categoria": "agua",
  "janela_dias": 7,
  "raio_m": 1000,
  "limiar_ocorrencias": 5,
  "gravidade_min": "media",
  "severidade": "alta"
}
```
Leitura: *"≥ 5 ocorrências de água, gravidade ≥ média, num raio de 1 km, em 7 dias → alerta de severidade alta"*.

### Avaliação (clustering espaço-temporal)
```sql
-- detecta aglomerados de ocorrências do mesmo tipo numa janela e raio
SELECT o1.id, count(o2.id) AS vizinhos
FROM ocorrencia o1
JOIN ocorrencia o2
  ON o2.tipo_id = o1.tipo_id
 AND o2.data_ocorrencia BETWEEN o1.data_ocorrencia - INTERVAL '7 days' AND o1.data_ocorrencia
 AND ST_DWithin(o1.localizacao::geography, o2.localizacao::geography, 1000)
WHERE o1.tipo_id = :tipo
GROUP BY o1.id
HAVING count(o2.id) >= 5;
```
O índice **espaço-temporal** (`btree_gist` em `(localizacao, data_ocorrencia)`) torna isso eficiente.

### Tipos de alerta
| Gatilho | Exemplo |
|---|---|
| **Frequência** | Vários registros de falta de água em curto período numa região |
| **Gravidade** | Qualquer ocorrência de gravidade alta de saúde |
| **Tendência** | Score do setor subindo N pontos entre períodos |
| **Limiar do Censo** | Indicador ultrapassa X pontos acima da média oficial |
| **SLA de ação** | Ação `em_andamento` ultrapassa `data_prevista` |

### Priorização automática
```
prioridade = score_regiao_afetada × fator_severidade × população_afetada
```
Alertas entram numa **fila ordenada por prioridade** — o gestor vê primeiro o que é mais urgente e afeta mais gente.

```mermaid
flowchart LR
    EV[Nova ocorrência / job agendado] --> ENG[Motor de regras]
    ENG -->|regra satisfeita| AL[Cria alerta]
    AL --> PR[Calcula prioridade]
    PR --> Q[Fila priorizada + notificação]
    Q --> ACT[Líder/gestor reconhece → cria ação]
```

### Evolução futura (opcional)
O motor de regras é a base **confiável**. Numa fase posterior, modelos estatísticos podem **complementar** (não substituir): detecção de anomalia (taxa observada vs. esperada), previsão sazonal (ex.: estiagem → falta de água). Sempre com explicabilidade e validação humana.

---

## 5. Cruzamento infraestrutura × saúde (módulo j — diferencial)

Correlação entre condições estruturais e saúde, p. ex. doenças de veiculação hídrica vs. saneamento:

```sql
-- famílias com doença hídrica recorrente E sem saneamento adequado
SELECT count(DISTINCT f.id) AS familias_em_risco
FROM familia f
JOIN domicilio d ON d.familia_id = f.id
JOIN saude_registro sr ON sr.familia_id = f.id
WHERE sr.categoria = 'hidrica' AND sr.recorrente
  AND d.esgotamento_sanitario IN ('vala_ceu_aberto','sem_solucao');
```
Esse cruzamento vira **evidência** ("X famílias com diarreia recorrente vivem sem saneamento") e alimenta tanto alertas quanto relatórios de incidência.

---

## 6. Pipeline de cálculo (jobs)

```mermaid
flowchart LR
    CRON[Agendador] --> J1[Recalcula indicadores → indicador_snapshot]
    CRON --> J2[Recalcula score por setor → score_regiao]
    CRON --> J3[Avalia regras de alerta → alerta]
    EVT[Evento: nova ocorrência validada] --> J3
    J1 --> DASH[Dashboard]
    J2 --> MAPA[Mapa de urgência]
    J3 --> FILA[Fila priorizada]
```
- **Frequência**: indicadores e score diários (ou sob demanda); regras de alerta também orientadas a evento para urgência.
- **Idempotência**: cada job grava snapshot com `periodo` e `calculado_em` — histórico preservado para a linha do tempo.

---

[← Anterior: 05 — Geo/IBGE](05-geo-ibge.md) · [Próximo: 07 — Migração →](07-migracao.md)
