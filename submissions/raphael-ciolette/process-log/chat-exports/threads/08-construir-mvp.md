# Thread: Construir MVP do app para testar na Vercel

> 28/11/2026, 16:24–16:34 (Brasília). Mensagens do Raphael literais; respostas do agente resumidas fielmente. Registro: [`process-log/08-mvp-app.md`](../../08-mvp-app.md), 20 prints em `screenshots/08-mvp/`.

**16:24 · Raphael**
> Agora quero que voce me entregue o modelo do app em MVP para subir na vercel e testar todas as paginas do app. Sem pull request, estamos em testes ainda e quero avaliar enquanto voce aprimora a analise das oportunidades e das regras

**16:25–16:33 · Agente** — Checklist: layout com sidebar e "Ver como…", Início (KPIs, faixa A–E, lista por nota), Pipeline kanban (arrastar, edição, filtros), Como o score funciona, Painel do time/escritórios, lint/build/testes, 20 prints, commit/push e preparo da Vercel (`vercel.json`).

**16:33 · Agente** — MVP pronto, sem PR: "Ver como…" (diretoria, 6 managers, 35 vendedores), Início com o porquê de cada nota, Pipeline com arrastar (nota recalculada), modais de ganho/perda, edição com histórico e filtros, painéis de time e diretoria (funil, win rate, ciclo, carteira), página do score. 20/20 testes, paridade 2.089/2.089, fluxo testado no navegador. Passos da Vercel (sem token na sessão). **O código ficou na branch provisória `claude/project-thread-1qd6bx`.** Achado: o time do Dustin Brinkmann (Central) tem 193 deals em negociação, 190 vencidos.

**16:33 · Orquestrador → agente** — Raphael quer uma branch só: juntar o MVP na `submission/raphael-ciolette` (rebase sobre `365bdac`), apagar a provisória e ajustar a Vercel para a branch certa.

**16:34 · Agente** — MVP na `submission/raphael-ciolette`, depois da análise. Orienta apagar as `claude/...` no GitHub (sessão não apaga branch remota), não mexer na `main`, Production Branch = `submission/raphael-ciolette`. O log do MVP passa a ser a etapa 08 (a 07 é da análise).
