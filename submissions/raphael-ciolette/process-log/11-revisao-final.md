# Etapa 11 — Revisão final do app publicado

> Início: 2026-11-28 17:17.
> Revisão ponto a ponto feita pelo Raphael com o Claude Code, no app publicado (https://ai-master-challenge-ten.vercel.app) e no dev local.
> Prints em [`screenshots/11-revisao/`](screenshots/11-revisao/), numerados na ordem da revisão.

## Antes dos pontos
- **17:00, conformidade:** conferi o challenge 003 e as regras de submissão. Nada desclassifica. Corrigido: URL do app e setup com `npm ci`/`test`/`build` no README, etapa 10 no índice do process log (commit `bd54361`). Fica com o Raphael: chat exports, README e `decisoes-do-raphael.md` na primeira pessoa.
- **17:10, rodar local:** `npm ci`, `npm run lint`, `npm test` (20/20, paridade 2.089/2.089) e `npm run build` (6 rotas estáticas) sem erro.

## Pontos levantados

| # | Hora | Pedido do Raphael | Página / perfil | O que encontrei | Correção (arquivo · commit) ou decisão | Motivo | Print |
|---|---|---|---|---|---|---|---|
| 1 | 17:18 | Remover de todos os arquivos a nota "Projeto pessoal (não é ROI Ventures)" | Documentação (sem tela) | A nota aparecia em 15 arquivos de texto: `CLAUDE.md`, 5 em `docs/`, 7 em `process-log/` e 2 em `chat-exports/`. Os prints `chat-exports/14_…` e `15_…` também mostram a frase dentro da conversa | Texto removido dos 15 arquivos, sem mexer em mais nada (este commit). Os prints ficaram para decisão do Raphael | A nota era instrução interna para os agentes e não diz nada ao avaliador | — |
