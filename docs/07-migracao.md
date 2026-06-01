# 07 — Monitoramento de Migração

[← Voltar ao índice](../README.md)

A evasão populacional é um sintoma crítico: quando moradores saem por falta de água, trabalho ou infraestrutura, a comunidade perde força e direitos territoriais. Este módulo torna a migração **visível, mensurável e correlacionável** com as deficiências locais.

---

## 1. Modelo de dados

Tabela `migracao` (ver [`schema.sql`](../database/schema.sql)):

| Campo | Descrição |
|---|---|
| `membro_id` / `familia_id` | quem migrou |
| `tipo` | **saída** (deixou a comunidade) · **entrada** · **retorno** |
| `data_evento` | quando |
| `origem_geo` | ponto de origem (geralmente o domicílio na comunidade) |
| `destino_municipio_ibge` / `destino_uf` | destino oficial (vinculado à malha IBGE) |
| `destino_geo` | ponto/centroide do destino |
| `motivo` | **trabalho · estudo · saúde · infraestrutura · família · violência · outro** |
| `descricao` | contexto livre |

O vínculo do destino ao **código de município IBGE** permite agregar fluxos e desenhar arcos origem→destino no mapa com geometria oficial.

```mermaid
erDiagram
    MEMBRO ||--o{ MIGRACAO : protagoniza
    IBGE_MUNICIPIO ||--o{ MIGRACAO : "destino"
    MIGRACAO {
        enum tipo "saida/entrada/retorno"
        enum motivo
        point origem_geo
        point destino_geo
        char destino_municipio_ibge
    }
```

---

## 2. Registro do evento de migração

Fluxo de coleta (pelo agente, geralmente em visita): identifica o membro, marca tipo (saída), seleciona o **município de destino** (busca na malha IBGE) e o **motivo**. O `origem_geo` é preenchido automaticamente a partir do domicílio da família.

```
POST /api/v1/migracoes
{
  "membro_id": "...", "familia_id": "...",
  "tipo": "saida", "data_evento": "2026-03-10",
  "destino_municipio_ibge": "2927408",   // Salvador/BA
  "motivo": "trabalho",
  "descricao": "Foi trabalhar na construção civil"
}
```
O `destino_geo` é derivado do centroide do município (`ibge_municipio.geom`) quando não há ponto preciso.

---

## 3. Visualização: fluxo migratório no mapa (módulo h)

Fluxos **agregados** origem→destino, desenhados como **arcos/linhas** com espessura proporcional ao volume:

```mermaid
flowchart LR
    COM[Comunidade quilombola] -->|18 saídas · trabalho| SSA[Salvador]
    COM -->|7 saídas · estudo| FSA[Feira de Santana]
    COM -->|4 saídas · saúde| BSB[Brasília]
    RET[Retornos: 3] --> COM
```

Endpoint agregador:
```
GET /api/v1/migracoes/fluxo?desde=2025-01-01&tipo=saida
→ [
    { "destino_municipio_ibge":"2927408", "destino_nome":"Salvador",
      "origem": [lon,lat], "destino": [lon,lat],
      "volume": 18, "motivo_predominante":"trabalho" },
    ...
  ]
```

Consulta de agregação:
```sql
SELECT m.destino_municipio_ibge,
       mun.nome AS destino_nome,
       count(*) AS volume,
       mode() WITHIN GROUP (ORDER BY m.motivo) AS motivo_predominante,
       ST_Centroid(c.territorio) AS origem,
       ST_Centroid(mun.geom)     AS destino
FROM migracao m
JOIN ibge_municipio mun ON mun.codigo_ibge = m.destino_municipio_ibge
JOIN comunidade c ON c.id = m.comunidade_id
WHERE m.tipo = 'saida' AND m.data_evento >= :desde
GROUP BY m.destino_municipio_ibge, mun.nome, mun.geom, c.territorio;
```

No front-end (MapLibre), os arcos podem usar a camada `line` com largura por `volume`, ou uma camada de arcos curvos (deck.gl `ArcLayer`) para um mapa de fluxo expressivo. Setas indicam direção.

**Painel complementar**: ranking de **principais destinos** e distribuição de **motivos** (gráfico de barras/pizza).

---

## 4. Indicadores de migração

| Indicador | Fórmula | Leitura |
|---|---|---|
| **Taxa de migração (saída)** | saídas no período ÷ população média × 100 | intensidade da evasão |
| **Saldo migratório** | (entradas + retornos − saídas) | a comunidade cresce ou esvazia? |
| **Top destinos** | ranking por volume de saídas | para onde vão |
| **Distribuição de motivos** | % por motivo | por que vão |
| **Perfil etário/escolar dos que saem** | cruzamento com `membro` | perda de jovens/qualificados? |

```
GET /api/v1/migracoes/indicadores?desde=2025-06-01&ate=2026-06-01
→ { "taxa_saida": 12.4, "saldo": -15, "top_destinos":[...], "motivos": {"trabalho":0.58,"estudo":0.21,...} }
```

---

## 5. Correlação migração × problemas locais (o insight central)

A pergunta-chave: **a evasão está ligada às deficiências estruturais?** O sistema cruza o **motivo da migração** com os **indicadores/score do setor de origem**:

```sql
-- saídas por motivo 'infraestrutura' originadas em setores de score alto
SELECT s.codigo_setor, sr.score_total,
       count(*) FILTER (WHERE m.motivo IN ('infraestrutura','trabalho')) AS saidas_estruturais
FROM migracao m
JOIN familia f ON f.id = m.familia_id
JOIN ibge_setor_censitario s ON s.codigo_setor = f.setor_censitario_id
JOIN LATERAL (
    SELECT score_total FROM score_regiao
    WHERE area_ref = s.codigo_setor ORDER BY periodo DESC LIMIT 1
) sr ON true
WHERE m.tipo='saida'
GROUP BY s.codigo_setor, sr.score_total
ORDER BY sr.score_total DESC;
```

Resultado típico: *"Os setores com maior carência de água e saneamento (score > 70) concentram 64% das saídas por trabalho/infraestrutura."* Isso transforma a migração em **argumento de incidência**: investir em infraestrutura **retém população** e protege o território.

```mermaid
flowchart LR
    PROB[Deficiências: água, saneamento, trabalho] --> EVAS[Evasão / migração de saída]
    EVAS --> ENF[Enfraquecimento territorial]
    SIST[Sistema correlaciona score × motivo] --> ARG[Argumento p/ política pública]
    ARG --> INV[Investimento estrutural]
    INV -.retém população.-> COM[Comunidade]
```

---

## 6. Privacidade na migração

Dados de migração são **pessoais e potencialmente sensíveis** (especialmente motivo `violência` ou `saúde`):
- Visualizações de fluxo e indicadores usam **dados agregados** (nunca expõem o indivíduo no mapa público).
- Motivos sensíveis recebem tratamento reforçado e podem ser omitidos de relatórios públicos.
- Aplica-se a mesma base legal e anonimização descritas em [09 — Segurança e LGPD](09-seguranca-lgpd.md).

---

[← Anterior: 06 — Inteligência e alertas](06-inteligencia-alertas.md) · [Próximo: 08 — Offline e sincronização →](08-offline-sync.md)
