# CLAUDE.md — regras para agentes nesta submissão

Projeto **pessoal** de Raphael (AI Master Challenge 003 — Lead Scorer). **Não é ROI Ventures.**
Responder em **português**, de forma objetiva e curta.

## Regras do desafio (inegociáveis)
- Branch: `submission/raphael-ciolette`. Um PR só, para `main` do repo original, título `[Submission] Raphael Ciolette — Challenge 003`. **Não abrir o PR** sem pedido explícito do Raphael.
- **Só altere arquivos dentro de `submissions/raphael-ciolette/`.** Nada fora desta pasta (nem `.gitignore` da raiz).
- A raiz ignora `submissions/` no `.gitignore`: use `git add -f submissions/raphael-ciolette/...` ao commitar.
- Process log é obrigatório: cada etapa relevante gera evidência em `process-log/` (o que foi pedido, o que a IA fez, onde errou, o que foi corrigido, decisões do Raphael).

## Decisões de produto já tomadas (não reabrir sem o Raphael)
- Stack: Next.js + React + TypeScript em `solution/`; sem banco; local primeiro, deploy Vercel depois.
- **Sem IA generativa dentro do app.** IA só na construção e na documentação.
- Dados: CSVs originais em `data/raw/` (não editar). `scoring/score.py` gera `data/processed/leads.json`. O app lê cópias em `solution/src/data/` (`npm run data`).
- Modelo: atributos (vendedor, produto, conta, setor) **não** entram no score (AUC ≈ 0,50). Sinal = idade do deal.
- Classificação M1: matriz **Momento × Valor**. Notas A–E com cor; **E só para Prospecting de baixo valor (MG Special)**; deals > 138 dias = alerta (follow-up ou revisar oportunidade); `priority_rank` 1..2089.
- App: kanban das 4 etapas; acessos vendedor (só o seu escritório), manager (todos + filtro por vendedor), diretoria (todos os escritórios).

## Em aberto (placeholders)
- Schema final do card e tags: definido em outra thread ("Definir tags dos cards e arquitetura de dados"). `solution/src/lib/types.ts` é placeholder. **Não construir UI** em cima dele até o schema sair.

## Organização multiagente
Cada papel trabalha na sua thread e só mexe na sua área:
| Agente | Área |
|---|---|
| Orquestrador | coordenação, README, CLAUDE.md |
| Dados / scoring | `data/`, `scoring/` |
| Frontend | `solution/` (UI) |
| Acessos / dashboards | `solution/` (rotas e visões por perfil) |
| QA / docs | `docs/`, `process-log/`, testes |

## Convenções
- Commits pequenos e descritivos em português. Não reescrever histórico.
- Antes de commitar código do app: `npm run lint` e `npm run build` em `solution/`.
- Mudou o scoring? Rode `python3 scoring/score.py` (de dentro de `scoring/`) e versione o JSON gerado.

## Camada de dados (agente Dados & Score) — caminhos combinados
- Seed: `scoring/build_seed.py` → `data/processed/{deals,team,products,accounts}.json`; `score.py` também gera `data/processed/scoring-config.json`. `npm run data` copia para `solution/src/data/`.
- Contrato de tipos: `solution/src/lib/types.ts` (oficial, não é mais placeholder). Mudança de tipo passa pelo orquestrador.
- UI importa só de `@/lib` (`solution/src/lib/index.ts`): `seed`, `TODAY`, `buildViews`, `buildPersonas`, permissões (`scopeDeals`, `canEdit`, `canEditField`, `canReopen`…), `LocalRepository`, `LOST_REASONS`.
- Áreas: `src/lib/scoring`, `src/lib/data`, `src/lib/auth` = Dados & Score. `src/components`, `src/app` = UI.
- Testes: `npm test` em `solution/` (vitest, `solution/tests/`). Paridade TS × `leads.json` tem que ficar 2.089/2.089.
- Acessos (substitui a linha antiga em "Decisões"): vendedor vê só os próprios deals; manager só o seu time; diretoria tudo, só leitura.
