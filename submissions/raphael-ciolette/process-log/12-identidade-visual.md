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
- `solution/src/components/design/tokens.css` — paleta Navy (claro e escuro), sem brilho de fundo nem degradê, raios de 8/10/4 px, sombras curtas, `--ds-on-primary` escuro no tema escuro, tokens `--ds-side-*` (usados pela sidebar desde `6066211`), `--ds-font` com `var(--font-plex)`.
- `solution/src/app/globals.css` — suavização da fonte e cor de seleção.
- `solution/src/app/layout.tsx` — IBM Plex Sans via `next/font/google` (400–700, `display: swap`, variável `--font-plex` no `<html>`).
- `solution/src/components/app/shell.module.css` — sidebar azul-marinho (tokens redefinidos dentro de `.side`), gaveta do celular (liberado pelo Raphael às 19:10).
- `solution/src/components/panels/panels.module.css` — grade de KPIs por quantidade (4 a 7 cards, `--kpi-cols` para personalizar), faixa lateral, valor que encolhe com o card, ajustes de celular (liberado às 19:10).
- `solution/src/components/pipeline/pipeline.module.css` — só o bloco de celular dos filtros (2 colunas), commit `6066211`.
- `docs/identidade-visual.md` (novo) e este log.

## Verificação
- Build numa cópia limpa (HEAD + só os 3 arquivos, fora da pasta do dev, que estava ligado na 3000 e com mudanças da outra sessão): `npm run lint` ok, `npm test` 32/32, `npm run build` ok (6 rotas estáticas).
- Prints do build rodando: acesso [`02`](screenshots/12-identidade/02-acesso-claro.png) / [`03`](screenshots/12-identidade/03-acesso-escuro.png), Início [`04`](screenshots/12-identidade/04-inicio-claro.png) / [`05`](screenshots/12-identidade/05-inicio-escuro.png), Pipeline [`06`](screenshots/12-identidade/06-pipeline-claro.png) / [`07`](screenshots/12-identidade/07-pipeline-escuro.png) (vendedora Lajuana Vencill).
- Não testado: celular.

## Pendências
Nenhuma. Sidebar navy, KPIs, celular e contraste foram fechados às 19:45 e na finalização (~19:55), nas seções abaixo. Não testado: aparelho celular real (só emulação 390 × 844).

## Evidência (regra do Raphael, 18:28)

| Hora | Pedido do Raphael | O que foi feito | Decisão e motivo | Print |
|---|---|---|---|---|
| 18:16 | (imagem enviada no chat) KPIs do Pipeline quebrando em 5 + 1 no tema escuro: "redimensionar os cards para que fiquem distribuídos igualmente ou de forma personalizada" | A imagem original só chegou pelo chat e não ficou salva em disco. Reproduzi o mesmo caso no build desta etapa com tela de 1280 px (vendedora Lajuana Vencill, tema escuro): 5 KPIs na primeira linha e "Perdidos (90 dias)" sozinho na segunda. Também se vê o valor "US$ 23,6 mil" encostando na borda do card | Correção fica em `components/panels/panels.module.css` (`.kpis`), fora dos arquivos liberados; o Raphael decidiu esperar a outra sessão terminar para não editar o mesmo arquivo ao mesmo tempo | [`08-kpis-5mais1-reproducao-1280px-escuro.png`](screenshots/12-identidade/08-kpis-5mais1-reproducao-1280px-escuro.png) (reprodução, não é a imagem original) |
| 18:28 | Regra fixa de evidência: print de cada tela relevante, salvar toda imagem enviada, registrar hora/pedido/feito/decisão/motivo, commit da evidência junto com cada mudança, `git pull --rebase` antes de cada push e trazer o print 20 de `chat-exports/` na sessão de revisão | Regra aplicada a partir daqui. `chat-exports/` vai só até o print 19 (`19_1715_claude-code-revisao-local-etapa2.png`); **não existe print 20** na pasta | Pendente com o Raphael: salvar o print 20 em `chat-exports/` (ou indicar onde está) | — |
| 18:39 | Enviou duas imagens no chat como "os arquivos" pedidos (imagem original dos KPIs e registro da conversa) | Salvas na pasta da etapa: **09** é o print da tela com as três sessões lado a lado; na coluna da direita (esta sessão) aparece a imagem original dos KPIs em 5 + 1 que ele mandou às 18:16, com o pedido "redimencionar os cards…". **10** mostra a regra de evidência sendo passada às sessões de Revisão e de Identidade visual e a resposta "Vou salvar" | O print 09 passa a ser a evidência original do pedido dos KPIs; o 08 fica como reprodução no build. O print 20 de `chat-exports/` é da sessão de revisão (regra 5), por isso não mexi nessa pasta | [`09-enviada-raphael-kpis-5mais1-no-chat-e-sessoes-paralelas.webp`](screenshots/12-identidade/09-enviada-raphael-kpis-5mais1-no-chat-e-sessoes-paralelas.webp) · [`10-enviada-raphael-regra-evidencia-e-sessoes-paralelas.png`](screenshots/12-identidade/10-enviada-raphael-regra-evidencia-e-sessoes-paralelas.png) |

**Nota sobre o `git pull --rebase`:** a outra sessão trabalha na mesma pasta e deixa alterações não commitadas, e o git recusa o rebase com a árvore suja. No push anterior (`f5770c9`) o remoto não tinha commits novos, então o push entrou sem rebase. Daqui em diante: `git fetch` antes de cada push e, se o remoto estiver à frente, `git pull --rebase --autostash` (guarda e devolve as alterações da outra sessão sem commitá-las).

## Pendências resolvidas: sidebar navy, KPIs e celular (19:10–19:45)

| Hora | Pedido do Raphael | O que foi feito | Decisão e motivo | Print |
|---|---|---|---|---|
| 19:10 | "Pendências para depois da outra sessão: sidebar azul-marinho (shell.module.css), KPIs sem a quebra 5 + 1 e sem valor encostando na borda (panels.module.css), e teste no celular. Comece a fazer essa revisão e ajustar para mobile também" | Prints de antes (desktop 1280/1440 e celular 390 px, claro e escuro) tirados no dev | Árvore limpa ao começar, ou seja, a outra sessão não tinha mudanças pendentes nesses arquivos | `11-antes-*.png` (6 prints) |
| 19:20 | (mesmo pedido) Sidebar | `shell.module.css`: a `.side` redefine os tokens só dentro dela (`--ds-surface`, `--ds-text`, `--ds-border`, `--ds-primary`… apontando para `--ds-side-*`). Assim botões, seletor de tema, avatar e links da sidebar viram navy sem editar outros componentes. Item ativo com texto branco e faixa azul-clara; sombra índigo antiga do logo trocada por sombra neutra. `tokens.css` ganhou `--ds-side-border` e `--ds-side-accent` (`#7cb8ff` claro / `#5aa9ff` escuro, 6,3:1 e 6,2:1 sobre o item ativo) | Redefinir tokens no escopo da sidebar evita mexer em `theme.module.css`, `AppShell.tsx` e nos botões, que são de outras áreas | `12-depois-pipeline-1280-claro.png` · `12-depois-celular-menu-aberto-claro.png` |
| 19:25 | (mesmo pedido) KPIs | `panels.module.css`: grade conta os KPIs com `:has()` e distribui por igual: 6 numa linha a partir de 1460 px, 3 × 2 abaixo disso, 2 por linha no celular (≤ 600 px); 4 KPIs ficam 4 ou 2 × 2. **Personalizável:** a página pode definir `--kpi-cols`. Faixa lateral de 4 px na cor do KPI (tons sóbrios), sem o brilho do canto e sem o "pulo" no hover. Valor com `container-type` no card e `font-size: clamp(18px, 12.5cqi, 28px)`: o número diminui com a largura do card e não encosta na borda | Atende ao pedido das 18:07 ("distribuídos igualmente ou de forma personalizada") sem mexer nas páginas | `12-depois-pipeline-1280-escuro.png` (3 × 2) · `12-depois-pipeline-1536-claro.png` (6 numa linha) · `12-depois-relatorios-1280-escuro.png` |
| 19:30 | (mesmo pedido) Celular | `panels.module.css` (≤ 600 px): KPI e painel mais compactos, título de 22 px, botão "Como usar" alinhado à esquerda, grade de painéis em 1 coluna. `shell.module.css`: padding menor no conteúdo e gaveta com até 86 % da tela. `pipeline.module.css` (≤ 600 px): filtros em 2 colunas de largura igual (antes ficavam com larguras soltas) | Achado no print de antes: filtros desalinhados e espaço sobrando no celular. O kanban continua com rolagem lateral por coluna (já existia) | `12-depois-celular-pipeline-escuro.png` · `12-depois-celular-inicio-claro.png` · `12-depois-celular-relatorios-claro.png` |
| 19:40 | — | Lint ok e `npm test` 44/44 no dev. O primeiro build da cópia **falhou** porque levei junto arquivos que a outra sessão estava editando naquele momento (`HomeView.tsx`, `TeamView.tsx`, `help.ts`, e ela tem arquivos novos ainda não commitados). Refiz a cópia com HEAD + só os meus 4 arquivos: build ok (9 rotas). Prints finais tirados desse build | Commit só com os meus 4 arquivos e os prints desta etapa; não toquei no trabalho em andamento da outra sessão | — |

Não testado: aparelho real (só emulação de 390 × 844 no Chrome headless).

## Finalização antes da submissão (~19:46–19:55)

| Hora | Pedido do Raphael | O que foi feito | Decisão e motivo | Print |
|---|---|---|---|---|
| ~19:46 | "Finalização antes da submissão. Antes de começar: git pull --rebase --autostash […] Feche as pendências da etapa 12, com print claro e escuro […] 1. Sidebar azul-marinho […] 2. KPIs sem quebra 5 + 1 e com faixa lateral, sem brilho […] a grade precisa funcionar com 5, 6 e 7 cards. 3. Print no celular (390 px) do acesso e do Pipeline nos dois temas. 4. Conferir contraste AA nos dois temas e atualizar docs/identidade-visual.md se algo mudar." | `git pull --rebase --autostash`: branch já em dia (o `7eabbf0` da nuvem já estava no histórico). Itens 1 e 2 já tinham entrado no commit `6066211`; conferidos de novo | — | — |
| ~19:47 | (item 2) 7 cards | Grade revista em `panels.module.css`: 7 cards ficam 7 numa linha a partir de 1700 px, 4 + 3 até 1100 px e 2 colunas abaixo disso; no celular, com quantidade ímpar (5 ou 7), o último card ocupa a linha inteira em vez de ficar sozinho pela metade | A sessão de Revisão vai pôr um 7.º KPI ("Esperado em prospecção"). Testei sem mexer na página: nos prints, um 7.º card foi clonado no navegador (rótulo "Esperado em prospecção", valor fictício "US$ 9,8 mil"); o card não existe no código | `13-pipeline-1280-claro-7kpis.png` (4 + 3) · `13-pipeline-1536-escuro-7kpis.png` (4 + 3) · `13-pipeline-1760-claro-7kpis.png` (7 numa linha) · `13-pipeline-1024-escuro-7kpis.png` (2 colunas) · `13-celular-pipeline-escuro-7kpis.png` |
| ~19:49 | (item 1 e 2) claro e escuro com 6 cards | Prints da sidebar navy e dos KPIs nos dois temas | — | `13-pipeline-1280-claro-6kpis.png` · `13-pipeline-1280-escuro-6kpis.png` · `13-pipeline-1536-escuro-6kpis.png` |
| ~19:49 | (item 3) celular 390 px | Acesso e Pipeline nos dois temas | — | `13-celular-acesso-claro.png` · `13-celular-acesso-escuro.png` · `13-celular-pipeline-claro.png` · `13-celular-pipeline-escuro.png` |
| ~19:51 | (item 4) contraste | Recalculado com a fórmula do `meta.ts`: todo texto passa no AA nos dois temas (pior caso 4,8:1, notas A e E com branco). **Achado:** a faixa do 1.º KPI (`#0b5cad`) dava 2,5:1 sobre o card escuro, abaixo do 3:1 de elemento gráfico. Corrigido para `var(--ds-primary)` (`#0b5cad` claro, `#5aa9ff` escuro) | `docs/identidade-visual.md` atualizado: tokens `--ds-side-border` e `--ds-side-accent`, tabela de contraste ampliada (foco, higiene, sidebar, tags, faixas), regra da grade e onde cada parte está aplicada | — |
| ~19:53 | — | `npm run lint` ok, `npm test` 44/44, `npm run build` ok numa cópia (HEAD + `panels.module.css`), antes do commit e de novo depois da correção da faixa. Prints tirados do build | Não editei páginas nem README. Observação: os filtros do Pipeline em 2 colunas no celular (`pipeline.module.css`) entraram no commit `6066211`, antes desta restrição | — |

## Commits
| Commit | Hora | O quê |
|---|---|---|
| `f5770c9` | 18:23 | Identidade Navy Executivo: `tokens.css`, `globals.css`, `layout.tsx` (IBM Plex Sans), `docs/identidade-visual.md`, este log e prints 00–07 |
| `3833d06` | 18:28 | Evidência: KPIs 5 + 1 reproduzido (print 08) e regra de evidência |
| `28a52f7` | 18:40 | Imagens enviadas pelo Raphael (prints 09 e 10) |
| `c52d35e` | 19:08 | Resumo da sessão em `chat-exports/sessoes-locais/identidade-visual.md` |
| `6066211` | 19:45 | Sidebar azul-marinho, KPIs distribuídos por igual, ajustes de celular; prints `11-antes-*` e `12-depois-*` |
| `0099339` | 19:54 | Grade para 5, 6 e 7 KPIs, faixa do 1.º KPI com contraste no escuro, doc de identidade revisado; prints `13-*` |
| (este) | 19:56 | Registro final: commits, ferramentas e resumo da sessão atualizados |

## Ferramentas e skills usadas nesta etapa
- **Skill UI/UX Pro Max** (`ui-ux-pro-max`, no Claude Code): `search.py --design-system --density 8` e buscas por domínio (`style`, `color`, `typography`, `google-fonts`). Base das 3 direções; parte das sugestões foi descartada (ver "O que a IA fez").
- **Claude Code** (app desktop, Opus 5.5): terminal, leitura e escrita de arquivos, lista de tarefas, envio de arquivos ao Raphael e o navegador embutido para ver o preview das direções.
- **Chrome headless controlado por script Node (CDP)**: todos os prints do app, com perfil, tema e largura definidos por `localStorage` e emulação de tela (desktop e celular 390 × 844). O 7.º KPI dos prints `13-*-7kpis` foi clonado no navegador só para testar a grade.
- **Script Node de contraste**: mesma fórmula WCAG 2.1 do `meta.ts`.
- **Next.js / npm**: `next/font/google`; `npm run lint` (ESLint), `npm test` (Vitest) e `next build` + `next start` numa cópia limpa fora da pasta do dev (para não corromper o `.next` do `npm run dev`).
- **Git**: `pull --rebase --autostash` (a outra sessão deixava alterações não commitadas na mesma pasta), `add -f` só dos arquivos desta etapa, `push` na branch, sem PR.
