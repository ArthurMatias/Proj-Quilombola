# 04 — UX/UI

[← Voltar ao índice](../README.md)

A UX é o fator de sucesso ou fracasso deste sistema. Os usuários têm **letramento digital heterogêneo**, **dispositivos modestos** e **conectividade intermitente**. O design parte de três pilares: **simplicidade radical**, **offline por padrão** e **co-criação com a comunidade**.

---

## 1. Personas

| Persona | Contexto | Dispositivo | Necessidade principal |
|---|---|---|---|
| **Dona Marta — Agente comunitária** | Visita casas, coleta dados em campo, muitas vezes sem sinal | Android modesto | Cadastrar rápido, offline, sem erro |
| **Seu João — Líder local** | Representa a comunidade, valida dados, leva demandas ao poder público | Tablet/celular | Visão geral, validar, gerar relatório de incidência |
| **Joana — Moradora** | Quer reportar um problema (falta d'água) e saber se foi resolvido | Celular simples | Registrar em poucos toques, acompanhar status |
| **Dr. Ribeiro — Gestor público** | Secretaria municipal; decide alocação de recursos | Desktop | Dashboard, regiões críticas, exportar dados |

> O **morador** é a persona mais sensível: baixo letramento digital é a regra. Se ela não consegue registrar uma ocorrência sozinha, o engajamento (módulo l) falha.

---

## 2. Jornadas-chave

### Jornada A — Agente cadastra família (offline)
```mermaid
flowchart LR
    A[Abre app sem sinal] --> B[Botão grande: Nova família]
    B --> C[Assistente passo a passo:<br/>1 localização · 2 membros · 3 moradia]
    C --> D[GPS captura ponto automaticamente]
    D --> E[Salva localmente ✓<br/>ícone de nuvem pendente]
    E --> F[Volta ao sinal → sincroniza sozinho]
```

### Jornada B — Moradora reporta problema (engajamento)
```mermaid
flowchart LR
    A[Abre app] --> B[Botão único gigante:<br/>Relatar problema]
    B --> C[Escolhe ícone:<br/>💧 água · 🗑️ lixo · ⚡ energia ...]
    C --> D[Tira foto + grava áudio opcional]
    D --> E[GPS marca o local]
    E --> F[Envia. Recebe protocolo + 'Acompanhe aqui']
    F --> G[Notificação quando status muda]
```
O **feedback de status** (Recebido → Em andamento → Resolvido) fecha o ciclo de confiança: a moradora vê que reportar **adianta**.

### Jornada C — Líder valida e leva ao poder público
```
Fila de validação → confere ocorrências pendentes → valida/rejeita
→ gera "Relatório de Incidência" (PDF) com mapa + indicadores → leva à reunião com a prefeitura
```

---

## 3. Telas principais

| Tela | Perfil | Conteúdo |
|---|---|---|
| **Home por perfil** | todos | Ações grandes e poucas: o que aquele perfil mais faz |
| **Relatar problema** | morador/agente | 1 toque por categoria, foto, áudio, GPS automático |
| **Assistente de cadastro** | agente | Wizard de 3–4 passos, salva a cada passo, funciona offline |
| **Mapa** | líder/admin | Camadas alternáveis (famílias, ocorrências, heatmap, score, fluxo migratório) |
| **Kanban de ações** | agente/líder/admin | Colunas Pendente · Em andamento · Resolvido (arrastar) |
| **Detalhe da ocorrência** | todos | Histórico Problema→Ação→Resultado + fotos + status |
| **Painel de indicadores** | líder/admin | Cartões grandes: % sem água, IVS, desemprego, regiões críticas |
| **Linha do tempo** | todos | Evolução da comunidade (problemas, ações, melhorias) |
| **Meus protocolos** | morador | Status das próprias solicitações + notificações |
| **Alertas** | líder/admin | Lista priorizada + mapa de urgência |

### Esboço do Painel (Dashboard) — wireframe textual
```
┌───────────────────────────────────────────────────────────────┐
│  Comunidade Kalunga            Período ▾   🔔 3 alertas críticos │
├───────────────┬───────────────┬───────────────┬───────────────┤
│ 42% SEM ÁGUA  │ IVS  0,61      │ DESEMPREGO 28% │ MIGRAÇÃO 12%  │
│ ▲ vs Censo 31%│ Alto           │ ▲ +4pp ano     │ ▼ saídas/ano  │
├───────────────┴───────────────┴───────────────┴───────────────┤
│  MAPA (heatmap de score) │  REGIÕES CRÍTICAS (ranking)         │
│  [setores em tons de cor] │  1. Setor 3  ████████ 87           │
│   ● famílias  ▲ ocorr.    │  2. Setor 1  ██████   64           │
│                           │  3. Setor 7  ████     41           │
├──────────────────────────┴────────────────────────────────────┤
│  LINHA DO TEMPO  ──●─────●───────●──────●──→  (problemas/ações) │
└───────────────────────────────────────────────────────────────┘
```

---

## 4. Acessibilidade (não-negociável)

Diretrizes para baixo letramento, baixa visão e dispositivos modestos:

1. **Ícones + texto + cor** sempre juntos (nunca cor sozinha — daltonismo; nunca texto sozinho — baixo letramento).
2. **Alvos de toque grandes** (≥ 48×48 dp), fontes ≥ 16sp, alto contraste (WCAG 2.1 **AA**, alvo AAA onde possível).
3. **Entrada por voz e áudio**: gravar áudio na ocorrência; rótulos podem ser lidos em voz (TTS).
4. **Linguagem simples e local**: termos da comunidade, não jargão técnico ("falta d'água" em vez de "desabastecimento hídrico"). Conteúdo co-validado com a comunidade.
5. **Fluxos curtos**: cada tarefa em poucos toques; o registro de ocorrência cabe em 1 tela + foto.
6. **Tolerância a erro**: rascunho salvo automaticamente; nada se perde se o app fechar.
7. **Feedback claro de estado**: ícone de "salvo localmente / sincronizando / sincronizado".
8. **Modo de baixo consumo de dados**: imagens comprimidas, mapas pré-baixados, sem vídeos pesados.
9. **Funciona em Android antigo** (WebView/PWA leve; testar em aparelhos de 2–3 gerações atrás).
10. **Internacionalização** preparada caso a comunidade use língua/expressões próprias.

---

## 5. Design system

| Elemento | Diretriz |
|---|---|
| **Identidade visual** | **Co-criada com a comunidade** — paleta, símbolos e nome definidos junto às lideranças, evitando estética genérica ou apropriação indevida |
| **Tipografia** | Fonte legível e robusta (ex.: Inter/Atkinson Hyperlegible), tamanhos generosos |
| **Cores** | Alto contraste; semáforo para gravidade (verde/amarelo/vermelho) com ícones redundantes |
| **Componentes** | Biblioteca baseada em **Radix UI + Tailwind** (acessível por padrão) |
| **Iconografia** | Conjunto consistente e culturalmente apropriado, sempre acompanhado de rótulo |
| **Padrões offline** | Estados visuais explícitos: offline, pendente, sincronizado, conflito |

> **Co-design não é cosmético.** Oficinas participativas definem vocabulário, ícones e prioridades de tela. Isso aumenta adoção e respeita a autonomia da comunidade (ver [10 — Desafios](10-desafios-roadmap.md)).

---

## 6. Engajamento da comunidade (módulo l)

A adoção depende de **valor percebido rápido**:
- **Registro em ≤ 3 toques** com foto e GPS automático.
- **Protocolo visível** e **notificação** a cada mudança de status — a pessoa vê que reportar funciona.
- **Mural de melhorias** (linha do tempo): mostra conquistas coletivas ("poço entregue no Setor 3").
- **Transparência**: a comunidade vê seus próprios indicadores, reforçando que o dado é dela.
- **Agentes como ponte**: para quem não usa smartphone, o agente registra presencialmente — inclusão digital assistida.

---

## 7. Prototipação recomendada

1. **Wireframes de baixa fidelidade** validados em oficina com a comunidade (papel/Figma).
2. **Protótipo navegável** das 3 jornadas-chave antes de codar.
3. **Teste de usabilidade em campo** com agentes e moradores reais, em aparelhos reais, **sem sinal**.
4. Só então, implementação com a pilha de [01 — Arquitetura](01-arquitetura.md).

> Posso gerar um protótipo visual navegável (React/Next.js) do dashboard e do fluxo de registro de ocorrência como próximo passo, se desejar.

---

[← Anterior: 03 — APIs](03-apis.md) · [Próximo: 05 — Geo/IBGE →](05-geo-ibge.md)
