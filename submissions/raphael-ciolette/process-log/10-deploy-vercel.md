# Etapa 10 — Deploy na Vercel

Data: 2026-11-28.

## Configuração
- Repo importado: `rciolette/ai-master-challenge` (conta Vercel do Raphael).
- Production Branch (Branch Tracking): `submission/raphael-ciolette`.
- Root Directory: `submissions/raphael-ciolette/solution`, com "Include files outside the root directory" ligado (o `prebuild` copia `../data/processed`).
- Build: `npm ci` + `npm run build` (definidos em `solution/vercel.json`). Sem variáveis de ambiente.

## Desafios
- O seletor de Root Directory do import só mostra a árvore da `main` (onde a pasta da submissão não existe). Solução: importar com `./`, trocar a Production Branch e digitar o Root Directory à mão em Settings → Build and Deployment.
- Sem deploy da branch nova após trocar o Branch Tracking: este commit (registro do deploy) dispara o primeiro build da `submission/raphael-ciolette`.

## Testes
- Build local com a mesma config: OK, 6 rotas estáticas (`/`, `/pipeline`, `/time`, `/como-funciona`, `/preview`, `/_not-found`).
  - _Atualização (etapa 11):_ hoje são 9 rotas, com `/vendas`, `/relatorios` e `/configuracoes`.

## Evidências
- `screenshots/10-deploy/01-vercel-root-directory-so-main.png`
- `screenshots/10-deploy/02-vercel-branch-tracking.png`

## Resultado
- URL de produção: https://ai-master-challenge-ten.vercel.app (build do commit 9879496 na `submission/raphael-ciolette`).
- Checagem por fetch (2026-11-28): as 5 rotas respondem HTTP 200 com o título certo: `/` "Lead Scorer", `/pipeline` "Pipeline · Lead Scorer", `/time` "Painel do time · Lead Scorer", `/como-funciona` "Como o score funciona · Lead Scorer", `/preview` "Design system · Lead Scorer".
- O conteúdo é renderizado no cliente (estado "Carregando pipeline…" no HTML estático), então a conferência visual é feita no navegador.
- Limitação: o proxy da sessão de nuvem bloqueia `*.vercel.app` para navegador headless, por isso os prints do app no ar vêm do navegador do Raphael.
- `screenshots/10-deploy/03-vercel-build-submission.png`
