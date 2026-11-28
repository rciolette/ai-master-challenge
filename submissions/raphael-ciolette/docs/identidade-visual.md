# Identidade visual — Navy Executivo

> Decisão do Raphael em 2026-11-28, entre 3 direções (Grafite Preciso, Navy Executivo, Receita Viva).
> Preview das três: [`process-log/screenshots/12-identidade/01-direcoes-todas.png`](../process-log/screenshots/12-identidade/01-direcoes-todas.png). Registro do processo: [`process-log/12-identidade-visual.md`](../process-log/12-identidade-visual.md).

## Ideia
Ferramenta de trabalho de vendas, para três públicos: o vendedor (usa o dia todo), o manager (acompanha o time) e a diretoria (lê números). O visual é sóbrio e corporativo: azul-marinho como base, um azul de destaque só para ações e item ativo, números grandes e alinhados. As cores fortes ficam reservadas para as **notas A–E** e as **palavras de ação** dos cards, que são a informação do app.

**Referências:** Stripe Dashboard (KPIs e tabelas limpas), Salesforce Lightning (densidade de CRM e sidebar escura), HubSpot (kanban de deals).

## Tipografia
- **IBM Plex Sans** (Google Fonts, via `next/font`), pesos 400, 500, 600 e 700. Fallback: `system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`.
- Números com `font-variant-numeric: tabular-nums` (já usado em valores, contagens e ranks).
- Escala: título da página 26 px/700; valor do KPI 28 px/700; texto 14 px; rótulos 11–12 px/600. Rótulo de KPI em caixa alta com `letter-spacing: 0.06em`. Corpo com `line-height` 1.5.

## Paleta

| Token | Claro | Escuro | Uso |
|---|---|---|---|
| `--ds-bg` | `#f4f6f9` | `#0a1422` | fundo da página |
| `--ds-bg-glow` | `none` | `none` | sem brilho (direção sóbria) |
| `--ds-surface` | `#ffffff` | `#0f1d30` | cards, painéis, modal |
| `--ds-surface-muted` | `#eef2f6` | `#15263c` | colunas do kanban, hover, campos |
| `--ds-surface-2` | `#ffffff` | `#0f1d30` | fundo do KPI (sólido, sem degradê) |
| `--ds-text` | `#0b1b2e` | `#e8eef6` | texto principal |
| `--ds-text-2` | `#33455c` | `#b6c4d6` | texto secundário |
| `--ds-text-muted` | `#566679` | `#8798ad` | rótulos e legendas |
| `--ds-border` | `#dbe2ea` | `#22354d` | contornos |
| `--ds-border-strong` | `#c3cdd9` | `#344a66` | contorno de campos e foco de hover |
| `--ds-primary` | `#0b5cad` | `#5aa9ff` | destaque: botão, item ativo, link |
| `--ds-primary-grad` | `#0b5cad` (sólido) | `#5aa9ff` (sólido) | botões principais |
| `--ds-on-primary` | `#ffffff` | `#07101c` | texto sobre o destaque |
| `--ds-focus` | `#0b5cad` | `#8cc4ff` | anel de foco |
| `--ds-avatar-bg` | `#dbe7f5` | `#1b3150` | avatar do perfil |
| `--ds-hygiene` | `#92400e` | `#fcd34d` | aviso de higiene do CRM |
| `--ds-side-bg` (novo) | `#0b1b2e` | `#07101c` | sidebar azul-marinho |
| `--ds-side-text` (novo) | `#ffffff` | `#e8eef6` | texto da sidebar |
| `--ds-side-muted` (novo) | `#b6c4d6` | `#8798ad` | itens inativos da sidebar |
| `--ds-side-active` (novo) | `#1b3150` | `#15263c` | fundo do item ativo da sidebar |

**Notas A–E e cores de status não mudam** (`--grade-*`, `--on-grade*`, `--time-*`): A `#dc2626`, B `#c2410c`, C `#fbbf24` com texto `#78350f`, D `#2563eb`, E `#64748b`. Ficam iguais nos dois temas porque o texto é medido contra a própria cor da nota.

## Contraste (WCAG 2.1 AA, mínimo 4,5:1)

| Par | Claro | Escuro |
|---|---|---|
| texto principal (pior caso entre bg, surface e muted) | 15,4:1 | 13,1:1 |
| texto secundário | 8,7:1 | 8,6:1 |
| texto apagado | 5,2:1 | 5,2:1 |
| destaque sobre surface | 6,7:1 | 6,9:1 |
| texto sobre destaque | 6,7:1 (branco) | 7,8:1 (escuro) |
| nota A / B / D / E com branco | 4,8 / 5,2 / 5,2 / 4,8 | igual |
| nota C (`#78350f` sobre `#fbbf24`) | 5,4:1 | igual |

Correção embutida: no tema escuro anterior o texto branco ficava sobre `#818cf8` (~3:1). Agora o texto sobre o destaque no escuro é escuro (`#07101c`).

## Formas e efeitos
- Raios: card 8 px (`--ds-radius-card`), painel/KPI 10 px (`--ds-radius-lg`), tag 4 px (`--ds-radius-tag`).
- Sombras curtas e discretas: `--ds-shadow` = `0 1px 2px rgb(11 27 46 / .05), 0 1px 3px rgb(11 27 46 / .06)`; `--ds-shadow-lg` = `0 4px 12px rgb(11 27 46 / .10)`. No escuro, sombra preta mais forte e contorno fazendo a separação.
- Sem brilho de fundo nem degradês decorativos. Movimento só em hover e foco, 150 ms, desligado com `prefers-reduced-motion`.
- KPI: faixa lateral de 4 px na cor do KPI (em vez da faixa superior com degradê e do brilho no canto), rótulo em caixa alta.

## O que depende de componentes (fora desta etapa)
Os tokens cobrem cores, fonte, raios e sombras. Três detalhes da direção moram em `.module.css` de componentes, que esta sessão não edita:
1. **Sidebar azul-marinho** — `components/app/shell.module.css` (`.side`, `.navItem`, `.active`) passar a usar `--ds-side-*`. Sem isso a sidebar segue branca/clara com o restante já em Navy.
2. **KPI com faixa lateral e sem brilho** — `components/panels/panels.module.css` (`.kpi::before`, `.kpi::after`).
3. **Grade dos KPIs** — mesmo arquivo (`.kpis`): hoje `auto-fit` quebra 6 KPIs em 5 + 1. Proposta: `repeat(var(--kpi-cols, auto-fit), minmax(160px, 1fr))`, com a página definindo `--kpi-cols` (6 em uma linha ou 3 × 2).
