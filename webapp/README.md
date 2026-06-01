# Raízes — Sistema Web (protótipo navegável)

Implementação em **Next.js + React + TypeScript + Tailwind + Leaflet** do sistema descrito na
[proposta de arquitetura](../README.md), com foco no estado de **Alagoas**.

**Procedência dos dados (importante):**
- **Dados oficiais (reais e citados):** população quilombola e saneamento do **Censo 2022 (IBGE)** e
  certificações da **Fundação Cultural Palmares / Iteral**. Ex.: 37.722 quilombolas em AL; Penedo (5.280),
  Traipu (2.938), Arapiraca (2.128); 98% vivem fora de territórios titulados; 78,9% sem saneamento adequado.
- **Registros operacionais (ilustrativos):** famílias, ocorrências, ações, migração e alertas. Dados
  individuais não existem publicamente — aqui demonstram o que o sistema coletaria num **piloto no
  Quilombo Muquém** (União dos Palmares). Marcados como "piloto/ilustrativo" na interface (selos `DataTag`).

## Como rodar

```bash
cd webapp
npm install        # já executado
npm run dev        # desenvolvimento → http://localhost:3000
# ou
npm run build && npm start   # produção
```

Abra **http://localhost:3000**.

## Módulos implementados

| Rota | Módulo do escopo |
|---|---|
| `/` | Painel de indicadores (e) — com comparação à linha de base do Censo |
| `/mapa` | Mapa geográfico (g) — camadas de score, heatmap, ocorrências e famílias |
| `/familias` | Cadastro de famílias (a) |
| `/ocorrencias` | Monitoramento de problemas (b) — com filtros por categoria/gravidade |
| `/acoes` | Ações & intervenções (c) — kanban Problema → Ação → Resultado |
| `/alertas` | Alertas inteligentes (f) — priorização automática |
| `/migracao` | Monitoramento de migração (h) — fluxo origem→destino no mapa |
| `/linha-do-tempo` | Linha do tempo da comunidade (i) |

## Estrutura

```
app/                 rotas (App Router)
components/           AppShell, Sidebar, Topbar, MapView/MapBox (Leaflet), Charts (Recharts), ui
lib/                 types.ts (domínio) e data.ts (dados fictícios)
```

## Design

- **Estética terrosa/editorial**: paleta terracota·ocre·verde-mata sobre papel creme, textura de grão.
- **Tipografia**: Fraunces (títulos) · Atkinson Hyperlegible (corpo, fonte de acessibilidade) · IBM Plex Mono (números).
- **Mapas**: MapLibre/Leaflet com tiles CARTO (sem token); marcadores e heatmap renderizados sobre a malha.

> Os dados oficiais (com fonte) e os registros ilustrativos do piloto ficam em `lib/data.ts` —
> separados e rotulados por procedência. Para produção, troque a camada ilustrativa por chamadas à API
> (NestJS) descrita em [docs/03-apis.md](../docs/03-apis.md), preservando os tipos de `lib/types.ts`.
>
> **Fontes oficiais:** [Censo 2022 quilombolas — IBGE](https://www.ibge.gov.br/brasil-quilombola/) ·
> [Alagoas: 37.722 quilombolas](https://www.tnh1.com.br/noticia/nid/censo-2022-alagoas-tem-37722-quilombolas-e-ocupa-o-6o-lugar-no-pais/) ·
> [Saneamento em territórios quilombolas](https://agenciadenoticias.ibge.gov.br/agencia-noticias/2012-agencia-de-noticias/noticias/40707-censo-2022-90-dos-quilombolas-em-territorios-delimitados-convivem-com-precariedades-no-saneamento-basico).
