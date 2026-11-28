# CLAUDE.md — regras para agentes nesta submissão

Projeto de Raphael (AI Master Challenge 003 — Lead Scorer).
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
- App: kanban das 4 etapas; acessos vendedor (só os próprios deals), manager (só o seu time, com filtro por vendedor), diretoria (tudo, só leitura).
- **Hierarquia de acesso vale em toda página e todo filtro** (regra do Raphael, 18:52): os dados de qualquer página vêm de `scopeDeals` (`src/lib/auth`) e os filtros só estreitam esse escopo, nunca ampliam. Diretoria filtra região, manager e vendedor; manager filtra só vendedores do time; vendedor não tem filtro de pessoa. Filtros zeram ao trocar de perfil. Página nova segue a mesma regra.

## Estado atual (2026-11-28, noite)
- App no ar em https://ai-master-challenge-ten.vercel.app (push na branch = deploy). Páginas: acesso por perfil (sem senha), Início, Pipeline (kanban + ficha do deal + registrar ganho/perda), Vendas, Relatórios, Configurações (data simulada, rotina e alertas), Painel do time, Como funciona e `/preview`. `solution/src/lib/types.ts` é o contrato oficial.
- Cards mostram a **palavra de ação** (Fechar, Decidir agora, Avançar, Reativar, Engajar, Nutrir, Engajar em lote, Encerrar), não a tag de prazo. A regra M1 não mudou.
- Identidade visual: Navy Executivo, IBM Plex Sans, temas claro/escuro/sistema (`docs/identidade-visual.md`).
- Início executivo para diretoria e manager (regionais ou vendedores, carteira por lead score, produtos, faturamento); vendedor mantém a fila de trabalho.
- Esperado sempre em dois números: "Esperado em negociação" e "Esperado em prospecção (premissa 41%)", em todas as páginas.
- Process log com as etapas 00 a 13 e `conversas/` (orquestrador, threads e resumos das sessões locais em `conversas/sessoes-locais/`). Testes: 55 (`npm test`), com paridade 2.089/2.089 e escopo de Vendas e Relatórios por perfil.
- Decisão (Raphael, 18:47): Prospecting mantém **41% como premissa** e é mostrado separado do esperado em negociação.

## A v1 (primeira tentativa, descartada)
- Os fatos estão em `process-log/conversas/sessoes-locais/v1-resumo.md`. Use os números de lá e não refaça as contas.
- Em uma frase: a v1 (26 e 27/11) tinha mais estrutura (6 agentes, banco, demo) e o score dela perdeu para a IA sozinha (AUC 0,622 contra 0,672). Por isso refiz mais simples.
- Ao citar a v1 no `README.md` ou no `process-log/00-contexto-v1-e-ferramentas.md`, seja curto e honesto e coloque o link para o resumo. As marcas `[RAPHAEL: ...]` são dele.

## Antes da PR (regra do Raphael)
- O Raphael reescreve, com as palavras dele e por último, o "O que eu adicionei" do README e o `process-log/decisoes-do-raphael.md`. Agentes não finalizam esse texto, só sugerem.
- A PR só abre com pedido explícito, depois de: data da submissão preenchida, ferramentas das sessões finais conferidas na tabela e conversas trazidas para `process-log/conversas/`.

## Organização multiagente
Cada papel trabalha na sua thread e só mexe na sua área:
| Agente | Área |
|---|---|
| Orquestrador | coordenação, README, CLAUDE.md |
| Dados & Score | `data/`, `scoring/`, `solution/src/lib` |
| Design system & Cards | `solution/src/components/{design,tags,card}` |
| UI/UX e Páginas | `solution/src/components`, `solution/src/app` |
| Revisor (QA) | testes, `process-log/`, correções pequenas de bugs claros |

## Convenções
- Commits pequenos e descritivos em português. Não reescrever histórico. Uma branch só (`submission/raphael-ciolette`): `git pull --rebase` antes do push; sem PR enquanto estiver em testes.
- Antes de commitar código do app: `npm run lint` e `npm run build` em `solution/`.
- Mudou o scoring? Rode `python3 scoring/score.py` (de dentro de `scoring/`) e versione o JSON gerado.

## Camada de dados (agente Dados & Score) — caminhos combinados
- Seed: `scoring/build_seed.py` → `data/processed/{deals,team,products,accounts}.json`; `score.py` também gera `data/processed/scoring-config.json`. `npm run data` copia para `solution/src/data/`.
- Contrato de tipos: `solution/src/lib/types.ts` (oficial, não é mais placeholder). Mudança de tipo passa pelo orquestrador.
- UI importa só de `@/lib` (`solution/src/lib/index.ts`): `seed`, `TODAY`, `buildViews`, `buildPersonas`, permissões (`scopeDeals`, `canEdit`, `canEditField`, `canReopen`…), `LocalRepository`, `LOST_REASONS`.
- Áreas: `src/lib/scoring`, `src/lib/data`, `src/lib/auth` = Dados & Score. `src/components`, `src/app` = UI.
- Testes: `npm test` em `solution/` (vitest, `solution/tests/`). Paridade TS × `leads.json` tem que ficar 2.089/2.089.
