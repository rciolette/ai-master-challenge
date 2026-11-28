# Etapa 08 — MVP do app (todas as páginas) e preparo da Vercel

> Projeto pessoal (não é ROI Ventures). 2026-11-28.

## O que foi pedido
Raphael: "quero o modelo do app em MVP para subir na Vercel e testar todas as páginas. Sem pull request, estamos em testes."
Escopo passado pelo orquestrador: sidebar + "Ver como…", Início (KPIs, faixa A–E, lista agrupada por nota), Pipeline kanban (drag and drop, edição, filtros), Como o score funciona, painel do time/escritórios para manager e diretoria, espaço para os insights da outra thread, prints de todas as telas.

## O que a IA fez
- **Shell** (`src/components/app`): sidebar, seletor "Ver como…" (diretoria, 6 managers, 35 vendedores), primeira tela de escolha de perfil, "Resetar demo". Perfil salvo no localStorage.
- **Início** (`src/components/home`): 5 KPIs, faixa A–E proporcional e clicável, lista agrupada por nota (D e E recolhidos), ordem = `priority_rank`, com tags, ação e o 1º motivo; clique mostra todos os motivos.
- **Pipeline** (`src/components/pipeline`): 4 colunas, drag and drop nativo (sem biblioteca), alternativa "Mover para…" (teclado/celular), modal de ganho (valor sugerido = tabela) e de perda (motivo), drawer de edição (conta, produto, vendedor só manager, observações) com histórico. Filtros: região, manager (diretoria), vendedor (manager e diretoria), nota, prazo, produto, período dos fechados (padrão 90 dias) e busca. Diretoria só lê.
- **Como o score funciona** (`src/app/como-funciona`): curva de chance por idade, matriz momento × valor com contagem real por célula, o que não entra no score (AUC 0,48–0,51), ações, backtest e limites. Tudo lido do `scoring-config.json`.
- **Painel do time** (`src/components/team`): KPIs (carteira, ganhos, win rate, ciclo, vencidos), funil, win rate, ciclo e carteira por vendedor (manager) ou por escritório/manager (diretoria, com filtro de região), notas da carteira empilhadas, tabela ordenável de vendedores.
- **Insights**: `src/content/insights.ts` (array vazio). Quando a thread de análise preencher, aparece no Início e no Painel sem mexer em código de tela.
- Gráficos: barras horizontais em HTML/CSS, sem biblioteca, com valor sempre em texto (não depende só da cor).
- Regra de negócio e acesso continuam só em `src/lib` (mesma regra M1 do Python, teste de paridade 2.089/2.089).

## Testes
- `npm run lint` ok · `npm run build` ok (6 rotas estáticas) · `npm test` 20/20 (inclui paridade).
- Teste de ponta a ponta com Playwright (script dos prints): troca de perfil, filtro por nota, editar e salvar observação, arrastar Prospecção → Negociação (nota recalculada: virou A), arrastar para Ganho e Perdido com modal, leitura da diretoria. Zero erros de console.

## Onde errou / corrigiu
- `npm test` falhava num clone limpo porque os JSON de `src/data` são gerados: adicionado `pretest: npm run data`.
- O primeiro roteiro de prints usou um manager do East, que não tem Prospecção; o print de drag foi refeito com Dustin Brinkmann (Central).

## Achado para a análise
- O time de Dustin Brinkmann (Central) tem 193 deals em negociação e 190 vencidos: receita esperada de US$ 43. Central concentra os vencidos e não tem nenhuma nota A.

## Prints (`screenshots/08-mvp/`)
01 seletor de perfil · 02 Início diretoria · 03 filtro nota B · 04 vendedor com motivos · 05 pipeline manager · 06 card expandido · 07 drag prospecção → negociação · 08 modal ganho · 09 modal perda · 10 drawer de edição · 11 filtro nota A · 12 diretoria leitura (West) · 13 painel manager · 14 painel diretoria · 15 painel East · 16 como funciona · 17–18 celular · 19 modo escuro · 20 vendedor sem deals.

## Deploy
`solution/vercel.json` pronto. Na Vercel: importar o fork, Root Directory = `submissions/raphael-ciolette/solution`, Production Branch = `submission/raphael-ciolette`. Sem token da Vercel nesta sessão, então o deploy é feito pelo Raphael (passos no README).
