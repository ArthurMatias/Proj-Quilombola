# 05 — Geodados e Estratégia da Malha IBGE

[← Voltar ao índice](../README.md)

A malha territorial do IBGE é a **espinha dorsal geográfica** do sistema: dá o contorno oficial de UFs, municípios e setores censitários, e fornece a **linha de base do Censo** para comparar a comunidade com a média oficial — munição para incidência política.

---

## 1. Fontes oficiais de dados

| Dado | Fonte | Formato | Uso |
|---|---|---|---|
| Malha de municípios e UFs | IBGE — Organização do Território / Malhas Territoriais | Shapefile, GeoJSON | Contorno e navegação do mapa |
| **Setores censitários (Censo 2022)** | IBGE — Malhas de setores | Shapefile | Unidade fina de agregação e join |
| Agregados por setor (Censo) | IBGE — Agregados por Setores Censitários / SIDRA | CSV | Linha de base (população, domicílios, saneamento) |
| Localidades / códigos | API IBGE `servicodados.ibge.gov.br/api/v1/localidades` | JSON | Validação de códigos de município/UF |
| Malhas via API | API IBGE `.../api/v3/malhas/...` | GeoJSON/TopoJSON | Contornos sob demanda |
| BCIM / cartografia base | IBGE — Base Cartográfica Contínua | Shapefile | Camadas de referência (hidrografia, vias) |

**Datum/SRID:** todos os dados oficiais usam **SIRGAS 2000**, cujo código EPSG é **4674**. O sistema padroniza tudo em 4674 e só reprojeta para **3857 (Web Mercator)** no momento de servir tiles ao navegador.

---

## 2. Ingestão da malha no PostGIS

### Opção A — `ogr2ogr` (recomendada, lida com vários formatos)
```bash
# Setores censitários de uma UF (ex.: Bahia), reprojetando para SIRGAS 2000
ogr2ogr -f PostgreSQL \
  PG:"host=localhost dbname=raizes user=postgres password=segredo" \
  BA_setores_2022.shp \
  -nln ibge_setor_censitario_raw \
  -t_srs EPSG:4674 \
  -nlt PROMOTE_TO_MULTI \
  -lco GEOMETRY_NAME=geom \
  -overwrite

# Municípios
ogr2ogr -f PostgreSQL PG:"..." BR_Municipios_2022.shp \
  -nln ibge_municipio_raw -t_srs EPSG:4674 -nlt PROMOTE_TO_MULTI
```

### Opção B — `shp2pgsql` (nativo PostGIS)
```bash
shp2pgsql -s 4674 -I -W LATIN1 BA_setores_2022.shp ibge_setor_censitario_raw \
  | psql "postgresql://postgres:segredo@localhost/raizes"
```

### Normalização para o schema do sistema
Os arquivos do IBGE trazem nomes de coluna próprios (`CD_SETOR`, `CD_MUN`, `NM_MUN`...). Após importar para tabelas `*_raw`, normaliza-se:
```sql
INSERT INTO ibge_municipio (codigo_ibge, nome, uf, geom)
SELECT cd_mun, nm_mun, substr(cd_mun,1,2), ST_MakeValid(geom)
FROM ibge_municipio_raw
ON CONFLICT (codigo_ibge) DO NOTHING;

INSERT INTO ibge_setor_censitario (codigo_setor, codigo_municipio, tipo, geom)
SELECT cd_setor, cd_mun, situacao, ST_MakeValid(geom)
FROM ibge_setor_censitario_raw
ON CONFLICT (codigo_setor) DO NOTHING;
```
`ST_MakeValid` corrige geometrias inválidas (comuns em shapefiles). Em seguida, `CREATE INDEX ... USING GIST` (já previsto no schema).

### Carga dos agregados do Censo (linha de base)
```sql
-- após COPY do CSV de agregados para uma tabela temporária:
UPDATE ibge_setor_censitario s
SET populacao_censo = a.v_populacao,
    domicilios_censo = a.v_domicilios
FROM agregados_censo_tmp a
WHERE a.cd_setor = s.codigo_setor;
```

---

## 3. Join espacial — atribuição automática de território

O sistema **nunca** pede para o usuário digitar setor/município. Ele deriva do ponto coletado por GPS:

```sql
-- Atribui setor e município a uma família a partir do ponto (já no trigger fn_atribui_setor)
SELECT s.codigo_setor, s.codigo_municipio
FROM ibge_setor_censitario s
WHERE ST_Contains(s.geom, :ponto_familia)   -- ponto em SRID 4674
LIMIT 1;
```

```mermaid
flowchart LR
    GPS[Ponto GPS da família/ocorrência] --> PIP{ST_Contains<br/>polígono do setor}
    PIP --> SET[setor_censitario_id]
    SET --> MUN[codigo_municipio]
    MUN --> AGG[agregação por setor/município<br/>para indicadores e score]
```

Isso garante **consistência total** entre os dados coletados e a geografia oficial — base para agregação de indicadores, score por região e comparação com o Censo.

---

## 4. Comparação com a linha de base do Censo (diferencial de advocacy)

Como os enums de acesso a serviços são **alinhados às categorias do Censo** (ver [02](02-modelagem-de-dados.md)) e cada família é atribuída a um setor, o sistema calcula:

```sql
-- % de domicílios sem acesso à água na comunidade vs. referência do setor
SELECT
  100.0 * count(*) FILTER (WHERE d.acesso_agua = 'sem_acesso') / count(*) AS pct_sem_agua_comunidade
FROM familia f JOIN domicilio d ON d.familia_id = f.id
WHERE f.comunidade_id = :id;
```
Resultado típico de painel: *"42% das famílias sem água — contra 31% da média do setor no Censo"*. Esse contraste é **prova objetiva de desigualdade** para levar a órgãos públicos.

---

## 5. Camadas do mapa (módulo g)

```mermaid
flowchart TB
    subgraph Mapa["Mapa MapLibre GL"]
        B[Camada base: contorno municípios/setores IBGE]
        F[● Famílias - pontos]
        O[▲ Ocorrências - pontos por gravidade]
        H[Heatmap de regiões críticas]
        S[Coropleto de score por setor - mapa de urgência]
        M[Fluxo migratório - linhas/setas O-D]
    end
    B --> F --> O --> H --> S --> M
```

Camadas alternáveis (toggle), todas servidas como **vector tiles (MVT)** vindos do PostGIS:

| Camada | Geometria | Fonte | Observação |
|---|---|---|---|
| Limites IBGE | polígonos | `ibge_municipio`, `ibge_setor_censitario` | simplificados p/ web |
| Famílias | pontos | `familia.localizacao` | clusterizados em zoom baixo; **anonimizados** em visão pública |
| Ocorrências | pontos | `ocorrencia.localizacao` | cor = gravidade, ícone = tipo |
| Heatmap | densidade | `ocorrencia` / `score_regiao` | KDE ou agregação por célula |
| Mapa de urgência | coropleto | `score_regiao` | tons por `score_total` (ver [06](06-inteligencia-alertas.md)) |
| Fluxo migratório | linhas | `migracao` agregada | arcos origem→destino (ver [07](07-migracao.md)) |

### Heatmap — duas abordagens
1. **Agregação por grade H3/hexágono** (recomendada para escala): conta ocorrências ponderadas por gravidade por célula → coropleto estável.
2. **Densidade de kernel (KDE)** para visual contínuo em áreas pequenas.

```sql
-- Heatmap por célula hexagonal (exemplo conceitual com agregação por setor)
SELECT s.codigo_setor,
       ST_AsMVTGeom(ST_Transform(s.geom,3857), ST_TileEnvelope(:z,:x,:y)) AS geom,
       sum(CASE o.gravidade WHEN 'alta' THEN 3 WHEN 'media' THEN 2 ELSE 1 END) AS peso
FROM ibge_setor_censitario s
JOIN ocorrencia o ON ST_Contains(s.geom, o.localizacao)
WHERE o.data_ocorrencia >= :desde
GROUP BY s.codigo_setor, s.geom;
```

---

## 6. Desempenho geoespacial

- **Simplificação para web**: `ST_SimplifyPreserveTopology(geom, tolerancia)` por nível de zoom — setores brutos são pesados.
- **Vector tiles (MVT)** via `ST_AsMVT`/`ST_AsMVTGeom` ou **pg_tileserv** → renderização rápida de milhares de feições.
- **Índices GIST** em todas as geometrias (no schema).
- **Materialização** de score por setor (`score_regiao`) → o mapa de urgência lê pronto, não recalcula.
- **PMTiles** para a **base offline** do território (ver [08](08-offline-sync.md)).

---

## 7. Resumo da estratégia IBGE

1. Baixar malha (setores 2022 + municípios) e agregados do Censo da UF da comunidade.
2. Importar em SRID **4674** com `ogr2ogr`, validar com `ST_MakeValid`, indexar com GIST.
3. Atribuir setor/município a cada família e ocorrência por **join espacial** (automático no trigger).
4. Usar os agregados do Censo como **linha de base comparativa** nos indicadores.
5. Servir limites, pontos, heatmap e score como **vector tiles**; pré-empacotar o território em **PMTiles** para uso offline.
6. Atualizar a malha quando o IBGE publicar nova versão (processo idempotente via `ON CONFLICT`).

---

[← Anterior: 04 — UX/UI](04-ux-ui.md) · [Próximo: 06 — Inteligência e alertas →](06-inteligencia-alertas.md)
