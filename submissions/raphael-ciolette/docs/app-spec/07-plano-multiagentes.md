# Challenge 003 · Etapa 7 — Plano de construção com multiagentes (2026-11-28)

> Cada agente = um chat/thread separado, para não misturar assuntos.

## Estrutura: 1 orquestrador + 5 agentes
| Agente | Responsável por | Entrega | Depende de |
|---|---|---|---|
| **Orquestrador** | Congelar o contrato (tipos + `scoring-config.json`), quebrar tarefas, revisar e integrar PRs, manter o process log | backlog, revisão, merge | — |
| 1. Dados & Score | `build_seed.py`, seed JSON, port da M1 para TS, teste de paridade com `leads.json` | `lib/scoring`, `data/seed` | contrato |
| 2. Design system & Cards | tokens de cor, componentes de tag, DealCard, drawer | `components/tags`, `components/card` | contrato |
| 3. Pipeline | kanban, drag and drop, regras de movimentação, filtros, repositório local | `/pipeline`, `lib/data` | 1 e 2 |
| 4. Acessos & Painéis | personas, permissões, rota filtrada, telas Equipe e Diretoria | `/login`, `/equipe`, `/diretoria`, `lib/auth` | 1 |
| 5. QA & Docs | testes (paridade, permissões, tags), acessibilidade, prints, README e process log da submissão | `tests/`, `docs/` | todos |

## Ondas
1. **Onda 0 (orquestrador):** scaffold Next.js + contrato congelado.
2. **Onda 1 (em paralelo):** Dados & Score + Design system.
3. **Onda 2 (em paralelo):** Pipeline + Acessos & Painéis.
4. **Onda 3:** QA & Docs, deploy na Vercel.

Regra de ouro: nenhum agente muda o contrato sem passar pelo orquestrador.

## Status para começar (atualizado 2026-11-28)
- ✓ Fork `rciolette/ai-master-challenge` anexado; branch e esqueleto em criação em outra thread.
- ✓ Acessos: vendedor vê só os próprios deals, manager vê o time, diretoria vê tudo.
- ✓ Sem banco e sem login: edições no navegador, CSVs versionados no repo.
- Falta: nome da pasta `submissions/<nome>/` (vem da thread do esqueleto).
