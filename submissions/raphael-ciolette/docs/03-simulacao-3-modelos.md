# Challenge 003 · Etapa 3 — Simulação de 3 modelos de classificação (2026-11-28)

> Projeto pessoal (não é ROI Ventures). Código: `scoring/simulacao_3_modelos.py`.

Regras do Raphael: Engaging primeiro; camadas condicionais por etapa; **E só para Prospecting de menor valor**; deals > 138 dias saem do E e ganham sinalização "follow-up ou revisar".

Camadas usadas:
- **Momento** (Engaging): No ciclo ≤ 105 dias · Janela fechando 106–138 · Vencido > 138.
- **Valor**: Alto ≥ US$ 3 mil (GTK 500, GTX Plus Pro, GTX Pro, MG Advanced) · Médio US$ 500–3 mil (GTX Plus Basic, GTX Basic) · Baixo < US$ 500 (MG Special).

## Os 3 modelos
**M1 — Matriz Momento × Valor**
| | Alto | Médio | Baixo |
|---|---|---|---|
| No ciclo | A | B | C |
| Janela fechando | B | C | D |
| Vencido (sinalizado) | C | D | D |
| Prospecting | C | D | E |

**M2 — Etapa estrita**: Engaging ocupa A–C, Prospecting só D–E. A = no ciclo Alto; B = no ciclo Médio/Baixo + janela Alto; C = janela Médio/Baixo + todos os vencidos; D = Prospecting Alto/Médio; E = Prospecting Baixo.

**M3 — Score contínuo em camadas**: receita esperada (chance × valor) em escala log; vencido recebe chance residual de 3%; Prospecting recebe metade da chance de deal novo; Prospecting no máximo B; E só para Prospecting.

## Backtest (Engaging, 3 snapshots, ganhos em 90 dias)
| Modelo | Win top 20% | Receita top 20% | Win A | Win B | Win C | Win D |
|---|---|---|---|---|---|---|
| M1 Matriz | 35,5% | 62,1% | 34,5% | 30,9% | 20,0% | 0,9% |
| M2 Etapa estrita | 35,5% | 62,1% | 34,5% | 31,3% | 1,4% | — |
| M3 Score em camadas | 35,2% | 61,8% | 34,0% | 26,7% | 25,7% | 16,9% |
Prospecting não é testável (nenhum deal fechado tem histórico dessa fase).

## Distribuição no pipeline atual (2.089 abertos)
| Nota | M1 | M2 | M3 |
|---|---|---|---|
| A | 67 | 67 | 57 |
| B | 112 | 144 | 288 (213 Prospecting) |
| C | 865 (213 Prosp.) | 1.378 | 574 |
| D | 925 (167 Prosp.) | 380 (Prosp.) | 1.050 |
| E | 120 (Prosp.) | 120 (Prosp.) | 120 (Prosp.) |

Vencidos (1.291) no M1: 563 em C (valor alto) e 728 em D (valor médio/baixo), todos com a flag "follow-up ou revisar".

## Recomendação: M1
- Mesma receita capturada que os outros (~62%), mas é o único em que **cada nota cai de forma limpa**: A 34% → B 31% → C 20% → D 1%. O vendedor pode confiar que A > B > C > D.
- M2 joga 1.378 deals em C, misturando deals vivos com vencidos (C ganha só 1,4%): a nota perde sentido.
- M3 coloca 213 Prospecting em B, acima de deals em negociação, contra a regra "negociação primeiro".
- Ajuste sugerido para M1: dentro da mesma nota, a ordem é No ciclo → Janela → Prospecting → Vencido, e depois por valor.
