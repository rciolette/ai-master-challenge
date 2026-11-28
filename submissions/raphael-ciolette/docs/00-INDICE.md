# Challenge 003 · Lead Scorer — Índice da documentação

> Atualizado em 2026-11-28.

## Linha do tempo
| Etapa | Documento | Resumo |
|---|---|---|
| 1. Análise | [01-analise-regras-e-dados.md](01-analise-regras-e-dados.md) | Regras do desafio e qualidade dos dados |
| 2. Modelo | [02-modelo-scoring.md](02-modelo-scoring.md) | Atributos não preveem (AUC ~0,50); idade do deal prevê (AUC 0,63–0,73); v0 → v3 |
| 3. Simulação | [03-simulacao-3-modelos.md](03-simulacao-3-modelos.md) | M1 Matriz Momento × Valor escolhido (A 34% → D 1%) |
| 4. Tags | [app-spec/04-tags-dos-cards.md](app-spec/04-tags-dos-cards.md) | Nome, nota, prazo, ação, higiene; paleta corrigida para contraste |
| 5. Kanban e acessos | [app-spec/05-kanban-e-acessos.md](app-spec/05-kanban-e-acessos.md) | 4 colunas, movimentação, filtros, 3 perfis |
| 6. Arquitetura | [app-spec/06-arquitetura-de-dados.md](app-spec/06-arquitetura-de-dados.md) | Tipos, seed + log de eventos, pastas |
| 7. Multiagentes | [app-spec/07-plano-multiagentes.md](app-spec/07-plano-multiagentes.md) | Orquestrador + 5 agentes, ondas, pendências |
| Identidade visual | [identidade-visual.md](identidade-visual.md) | Navy Executivo, IBM Plex Sans, temas claro/escuro/sistema |

> As specs 04–07 são o desenho original (etapa de especificação). Depois, na revisão final, as tags de prazo do card viraram palavras de ação e entraram as páginas Vendas, Relatórios e Configurações: ver [../process-log/11-revisao-final.md](../process-log/11-revisao-final.md).

## Etapa 07 — Perfil de clientes, time e sinais
- [07-perfil-clientes-e-time.md](07-perfil-clientes-e-time.md): contas, performance do time, backtest de sinais novos, o que entra no score e métricas por visão.

## Process log (evidências)
- Índice completo das etapas: [../process-log/README.md](../process-log/README.md).
- [../process-log/02-modelo-scoring.md](../process-log/02-modelo-scoring.md): iterações 1–10 do modelo, erros da IA corrigidos.
- [../process-log/03-tags-e-arquitetura.md](../process-log/03-tags-e-arquitetura.md): iteração 11 (tags, kanban, acessos, arquitetura).
- Print: [app-spec/prints/preview-cards.png](app-spec/prints/preview-cards.png)

## Código e dados
| Arquivo | Para quê |
|---|---|
| `data/raw/*.csv` | Dados originais do desafio (não editar) |
| `data/processed/*.json` | Saídas do scoring e seed do app |
| `scoring/score.py` | Limpa, cruza e gera `leads.json` (M1) e `leads_accounts.json` |
| `scoring/backtest_*.py`, `simulacao_3_modelos.py` | Backtests e comparação de modelos |
| `scoring/analise_perfil.py`, `backtest_sinais*.py` | Etapa 07 → `insights.json`, `backtest_sinais.json` |
| `scoring/tags.py` | Regras das tags + testes + contraste → `tags_preview.csv` (gerado, não versionado) |
| `scoring/build_seed.py` | Gera o seed do app (`deals`, `team`, `products`, `accounts`) |
| `solution/` | App Next.js; regra M1 em TypeScript em `src/lib/scoring` |

## Decisões fechadas
Só abertos recebem nota · M1 Momento × Valor · E só para Prospecting de baixo valor · vencido (>138d) sinalizado · sem IA generativa no app · Next.js local → Vercel · "hoje" = 2017-12-31.
