# Etapa 12 — Identidade visual e tema do app

> Início: 2026-11-28 18:00. Sessão separada da revisão (etapa 11, ponto 5), feita com o Claude Code e a skill UI/UX Pro Max.
> Prints em [`screenshots/12-identidade/`](screenshots/12-identidade/). Documento da direção: [`docs/identidade-visual.md`](../docs/identidade-visual.md).

## Pedido do Raphael
Definir a identidade visual (fonte, paleta clara e escura, cards/KPIs, efeitos) de um app de vendas/RevOps usado por vendedor, manager e diretoria, em três etapas com ok entre elas: 3 direções com preview → documentar a escolhida → implementar. Restrições: contraste WCAG AA nos dois temas; notas A–E distintas e legíveis (C em âmbar claro com texto escuro); temas claro, escuro e sistema mantidos. Implementação só em `components/design/tokens.css`, `app/globals.css` e `app/layout.tsx`, porque outra sessão está editando as páginas.

## O que a IA fez
1. **Pesquisa com a skill** (`--design-system` com densidade 8 e buscas de estilo, cor e tipografia). Aproveitado: estilo *Data-Dense Dashboard*, a paleta "B2B Service" (navy + azul) e a regra de números tabulares. Descartado: o padrão "Lead Magnet + Form" (é de landing page, não de app) e as fontes Fira Code/Fira Sans (monoespaçada demais para cards de CRM).
2. **3 direções com preview** ([`00-direcoes-preview.html`](screenshots/12-identidade/00-direcoes-preview.html), print [`01-direcoes-todas.png`](screenshots/12-identidade/01-direcoes-todas.png)), a mesma tela de Pipeline no claro e no escuro:

| Direção | Referências | Fonte | Destaque claro / escuro | Cards e efeitos |
|---|---|---|---|---|
| 1 · Grafite Preciso | Linear, Attio, Vercel | Inter | `#4f46e5` / `#8b8cf8` | contorno fino, sem degradê |
| 2 · Navy Executivo | Stripe Dashboard, Salesforce Lightning, HubSpot | IBM Plex Sans | `#0b5cad` / `#5aa9ff` | sidebar navy, KPI com faixa lateral, raio de 8 px |
| 3 · Receita Viva | Ramp, Mercury, Pipedrive | Plus Jakarta Sans | `#0f766e` / `#2dd4bf` | degradê, brilho, raio de 16 px |

3. **Contraste calculado** (mesma fórmula de `meta.ts`): nas três direções, o texto fica entre 5,2:1 e 17:1 nos dois temas; as notas A–E não mudam (os hex ficam em `meta.ts`, fora dos arquivos liberados).
4. **Documentação** da direção escolhida em `docs/identidade-visual.md`: paleta token a token, contraste, tipografia, formas e o que depende de componentes.
5. **Implementação** nos 3 arquivos liberados.

## Onde a IA errou ou corrigiu
- **Achado no tema antigo:** no escuro, texto branco sobre `#818cf8` dava ~3:1 (reprova no AA). Agora o texto sobre o destaque no escuro é `#07101c` (7,8:1).
- **Número errado no log 11:** a nota C (`#78350f` sobre `#fbbf24`) tem 5,4:1, não 8,6:1. Passa no AA do mesmo jeito; o comentário em `tokens.css` foi corrigido.
- **Preview:** a legenda das notas saiu com a letra fora do círculo na primeira versão; corrigido antes do print.
- **`globals.css`:** cheguei a pôr `font-size: 14px` e `line-height: 1.5` no `body`, mas tirei, porque mudaria o tamanho de elementos de componentes que herdam a fonte.

## Decisões do Raphael
- **18:15** — escolheu a **Navy Executivo**.
- **18:16** — durante a etapa 1 pediu para corrigir os KPIs que quebravam em 5 + 1. Fica em `components/panels/panels.module.css` (`.kpis`), fora dos arquivos liberados; registrado como pendência.
- **18:20** — implementar **sem risco**: só os 3 arquivos. A sidebar azul-marinho (`shell.module.css`) e o KPI com faixa lateral e a grade de KPIs (`panels.module.css`) ficam para depois que a outra sessão terminar (ela tem mudanças não commitadas justamente em `panels.module.css` e `AppShell.tsx`).

## Arquivos
- `solution/src/components/design/tokens.css` — paleta Navy (claro e escuro), sem brilho de fundo nem degradê, raios de 8/10/4 px, sombras curtas, `--ds-on-primary` escuro no tema escuro, tokens novos `--ds-side-*` (ainda não usados), `--ds-font` com `var(--font-plex)`.
- `solution/src/app/globals.css` — suavização da fonte e cor de seleção.
- `solution/src/app/layout.tsx` — IBM Plex Sans via `next/font/google` (400–700, `display: swap`, variável `--font-plex` no `<html>`).
- `docs/identidade-visual.md` (novo) e este log.

## Verificação
- Build numa cópia limpa (HEAD + só os 3 arquivos, fora da pasta do dev, que estava ligado na 3000 e com mudanças da outra sessão): `npm run lint` ok, `npm test` 32/32, `npm run build` ok (6 rotas estáticas).
- Prints do build rodando: acesso [`02`](screenshots/12-identidade/02-acesso-claro.png) / [`03`](screenshots/12-identidade/03-acesso-escuro.png), Início [`04`](screenshots/12-identidade/04-inicio-claro.png) / [`05`](screenshots/12-identidade/05-inicio-escuro.png), Pipeline [`06`](screenshots/12-identidade/06-pipeline-claro.png) / [`07`](screenshots/12-identidade/07-pipeline-escuro.png) (vendedora Lajuana Vencill).
- Não testado: celular.

## Pendências
1. Sidebar azul-marinho: `components/app/shell.module.css` usar `--ds-side-*`.
2. KPI com faixa lateral e sem brilho; grade de KPIs sem quebra 5 + 1: `components/panels/panels.module.css`.

## Evidência (regra do Raphael, 18:28)

| Hora | Pedido do Raphael | O que foi feito | Decisão e motivo | Print |
|---|---|---|---|---|
| 18:16 | (imagem enviada no chat) KPIs do Pipeline quebrando em 5 + 1 no tema escuro: "redimensionar os cards para que fiquem distribuídos igualmente ou de forma personalizada" | A imagem original só chegou pelo chat e não ficou salva em disco. Reproduzi o mesmo caso no build desta etapa com tela de 1280 px (vendedora Lajuana Vencill, tema escuro): 5 KPIs na primeira linha e "Perdidos (90 dias)" sozinho na segunda. Também se vê o valor "US$ 23,6 mil" encostando na borda do card | Correção fica em `components/panels/panels.module.css` (`.kpis`), fora dos arquivos liberados; o Raphael decidiu esperar a outra sessão terminar para não editar o mesmo arquivo ao mesmo tempo | [`08-kpis-5mais1-reproducao-1280px-escuro.png`](screenshots/12-identidade/08-kpis-5mais1-reproducao-1280px-escuro.png) (reprodução, não é a imagem original) |
| 18:28 | Regra fixa de evidência: print de cada tela relevante, salvar toda imagem enviada, registrar hora/pedido/feito/decisão/motivo, commit da evidência junto com cada mudança, `git pull --rebase` antes de cada push e trazer o print 20 de `chat-exports/` na sessão de revisão | Regra aplicada a partir daqui. `chat-exports/` vai só até o print 19 (`19_1715_claude-code-revisao-local-etapa2.png`); **não existe print 20** na pasta | Pendente com o Raphael: salvar o print 20 em `chat-exports/` (ou indicar onde está) | — |
| 18:39 | Enviou duas imagens no chat como "os arquivos" pedidos (imagem original dos KPIs e registro da conversa) | Salvas na pasta da etapa: **09** é o print da tela com as três sessões lado a lado; na coluna da direita (esta sessão) aparece a imagem original dos KPIs em 5 + 1 que ele mandou às 18:16, com o pedido "redimencionar os cards…". **10** mostra a regra de evidência sendo passada às sessões de Revisão e de Identidade visual e a resposta "Vou salvar" | O print 09 passa a ser a evidência original do pedido dos KPIs; o 08 fica como reprodução no build. O print 20 de `chat-exports/` é da sessão de revisão (regra 5), por isso não mexi nessa pasta | [`09-enviada-raphael-kpis-5mais1-no-chat-e-sessoes-paralelas.webp`](screenshots/12-identidade/09-enviada-raphael-kpis-5mais1-no-chat-e-sessoes-paralelas.webp) · [`10-enviada-raphael-regra-evidencia-e-sessoes-paralelas.png`](screenshots/12-identidade/10-enviada-raphael-regra-evidencia-e-sessoes-paralelas.png) |

**Nota sobre o `git pull --rebase`:** a outra sessão trabalha na mesma pasta e deixa alterações não commitadas, e o git recusa o rebase com a árvore suja. No push anterior (`f5770c9`) o remoto não tinha commits novos, então o push entrou sem rebase. Daqui em diante: `git fetch` antes de cada push e, se o remoto estiver à frente, `git pull --rebase --autostash` (guarda e devolve as alterações da outra sessão sem commitá-las).

## Commit
Ver `git log` desta etapa: "style: identidade visual Navy Executivo (tokens, fonte IBM Plex Sans)".
