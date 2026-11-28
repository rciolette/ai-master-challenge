# Etapa 10 — Deploy na Vercel

Data: 2026-11-28. Projeto pessoal (não ROI Ventures).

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

## Evidências
- `screenshots/10-deploy/01-vercel-root-directory-so-main.png`
- `screenshots/10-deploy/02-vercel-branch-tracking.png`
