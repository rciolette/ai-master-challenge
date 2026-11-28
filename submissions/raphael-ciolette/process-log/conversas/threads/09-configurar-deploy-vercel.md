# Thread: Configurar deploy na Vercel

> 28/11/2026, 16:36–16:59 (Brasília). Thread aberta pelo orquestrador; as mensagens e prints do Raphael foram enviados no chat do projeto e repassados (ver [export do chat](../orquestrador/02-export-chat-projeto.md), 16:36–16:58). Respostas do agente resumidas fielmente. Registro: [`process-log/10-deploy-vercel.md`](../../10-deploy-vercel.md), prints `screenshots/10-deploy/` e `chat-exports/05` a `11`, `17`, `18`.

**16:37 · Agente** — Não controla o Chrome do Raphael; guia passo a passo (Import, Root Directory, "Include files outside the root directory", Next.js sem variáveis, primeiro deploy pode falhar, Production Branch, Redeploy).

**16:37 · Agente** — Build com a mesma config da Vercel (`npm ci` + `npm run build` em `solution`) passou; 5 páginas geradas. **Corrige o próprio passo 7: em vez de push vazio, sobe o registro do deploy no process log para disparar o build.**

**16:39 · Orquestrador → agente** — O seletor de Root Directory só mostra a `main` (print do Raphael).

**16:39 · Agente** — Normal: deploy com (root), depois Branch Tracking em Settings → Environments → Production, Root Directory digitado em Build and Deployment, Redeploy.

**16:57 · Orquestrador → agente** — Branch Tracking salvo, mas nenhum deploy da branch (print). Fazer o push do registro.

**16:57 · Agente** — Push na `submission/raphael-ciolette` (commit `9879496`, etapa 10 com 2 prints do Raphael).

**16:58 · Orquestrador → agente** — Build da `9879496` rodando (print); domínio `ai-master-challenge-ten.vercel.app`.

**16:59 · Agente** — **App no ar**: https://ai-master-challenge-ten.vercel.app. As 5 páginas respondem com o título certo (conferido por fetch); o conteúdo é renderizado no cliente e a nuvem bloqueia `vercel.app` no navegador, então os prints do app no ar vêm do Raphael. Registro da etapa 10 com 3 prints (commit `5369afb`).
