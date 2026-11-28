# Etapa 04 — Setup do repositório (2026-11-28)

- Pedido: configurar o fork para começar o trabalho numa branch nova.
- IA (Claude Code) leu README, CONTRIBUTING e submission-guide do desafio e aplicou as regras: branch `submission/raphael-ciolette`, tudo dentro de `submissions/raphael-ciolette/`.
- Pegadinha encontrada: o `.gitignore` da raiz ignora `submissions/`. Como não se pode alterar arquivos fora da pasta, os arquivos são adicionados com `git add -f`.
- Esqueleto Next.js 15 + TypeScript criado com `create-next-app`; a IA trocou a versão inicial (15.5.4, com CVE publicado) pela 15.5.29 corrigida.
- Artefatos das etapas anteriores trazidos para `data/`, `scoring/`, `docs/` e `process-log/`. Caminhos dos scripts ajustados para a nova estrutura; `score.py` foi rodado de novo e gerou `leads.json` idêntico ao original.
- UI não construída de propósito: schema/tags em definição em outra thread.
