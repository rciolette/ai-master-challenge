# Challenge 003 · Etapa 2 — Modelo de scoring (proposta v0)

> Projeto pessoal (não é ROI Ventures). 2026-11-28. Código: `scoring/score.py` → `scoring/leads.json`. Backtests: `scoring/backtest_atributos.py`, `scoring/backtest_idade.py`.

## Achado principal (muda o design)
**Vendedor, produto, conta, setor, região e vendedor × produto não preveem nada.**
- Validação cruzada 5-fold nos 6.711 deals fechados: AUC 0,48–0,51 para todos (0,50 = moeda).
- Split temporal (treino antes de set/17, teste depois): AUC 0,48–0,52.
- O spread de 47%–81% em vendedor × produto é **ruído**: embaralhando os resultados ao acaso, o spread fica em 45%–80% (200 permutações). Ou seja, é o que se espera de grupos com ~30–80 deals.
- O baseline óbvio (pontuar por vendedor × produto) seria um modelo que não funciona. Isso é o diferencial da submissão.

## O que prevê: idade do deal
Reconstruí o pipeline como ele estava no 1º dia de cada mês (mar–out/2017) e medi: dos deals abertos com idade X, quantos foram ganhos nos 90 dias seguintes.

| Idade em Engaging | Chance de ganhar em 90 dias |
|---|---|
| até 105 dias | 37%–46% (estável) |
| 106–120 | 19% |
| 121–138 | 6% |
| mais de 138 | **0%** (nenhum deal foi ganho depois de 138 dias) |

## Modelo proposto
- **Chance** = curva de idade acima (Prospecting, sem data, recebe 41% = chance de deal novo).
- **Valor esperado** = preço de tabela do produto (close_value/preço tem mediana 1,00).
- **Score 0–100** = percentil de chance × valor entre os deals vivos.
- **Explicação** por deal: idade + chance, valor, contexto do vendedor no produto (mostrado, mas sem peso) e alerta de conta faltando.

## Backtest (snapshot do pipeline, prever ganhos em 90 dias)
| Snapshot | AUC idade | Win rate top 20% (modelo) | Win rate top 20% (só valor) | Receita capturada no top 20% (modelo / só valor) |
|---|---|---|---|---|
| ago/17 | 0,73 | 48% | 32% | 61% / 48% |
| set/17 | 0,70 | 50% | 25% | 61% / 47% |
| out/17 | 0,63 | 35% | 23% | 64% / 49% |

Leitura: focar no top 20% do modelo captura ~62% da receita que vai entrar, contra ~48% ordenando só por valor.

## Faixas (pipeline em 31/12/2017, 2.089 deals abertos)
| Faixa | Regra | Deals | Receita esperada |
|---|---|---|---|
| Quente | vivo e score ≥ 70 | 269 | US$ 504 mil |
| Morno | vivo e score 40–69 | 128 | US$ 64 mil |
| Frio | score < 40 ou chance < 20% (106–138 dias) | 401 | US$ 63 mil |
| Zumbi | Engaging há mais de 138 dias | 1.291 | US$ 0 |

## Limitações (honestas)
- Dentro da janela viva (≤105 dias) a chance é quase plana, então a ordem entre deals vivos vem do valor. O tempo decide **vivo ou morto**; o valor decide **qual primeiro**.
- Dataset sintético: sem atividades, contatos ou e-mails, que seriam as features reais num CRM.
- 68% dos abertos sem conta: não usamos conta no score; vira alerta de higiene de CRM.

---
## v1 (após feedback do Raphael, 2026-11-28)
Decisões do Raphael: só deals **abertos** recebem nota; zumbis viram nota E (visíveis, não prioritários); Prospecting é ranqueado; **valor pesa forte**; IA generativa só para construção e documentação; fechados e contas viram referência interna.

**Score 0–100** = receita esperada (chance pela idade × preço do produto) em escala log com limites fixos. O valor é o fator dominante (preço varia 500×); a idade modula e zera os deals fora do ciclo. Mesmo deal = mesmo score, independente do resto do pipeline.

| Nota | Score | Cor | Significado | Deals |
|---|---|---|---|---|
| A | ≥ 75 | vermelho #DC2626 | Quente: fechar agora (Prospecting: engajar já) | 179 |
| B | 65–74 | laranja #EA580C | Aquecendo: follow-up na semana | 118 |
| C | 50–64 | amarelo #CA8A04 | Morno: manter cadência | 272 |
| D | < 50 | azul #2563EB | Frio: tocar em lote ou requalificar | 229 |
| E | fora do ciclo | cinza #6B7280 | Estratégico: campanhas de reativação | 1.291 |

**Por que a fórmula multiplicativa e não pesos 60/40:** no backtest, chance × valor capturou 61–64% da receita no top 20%, contra 48–61% da soma ponderada 60/40 e 47–49% de só valor (`scoring/backtest_score_final.py`).

**Referência interna de contas** (`scoring/leads_accounts.json`): por conta, setor, porte, deals ganhos, receita ganha, win rate, produto mais comprado e deals abertos. Achados: win rate por porte, receita e setor fica entre 61% e 65%; as 85 contas têm deals ganhos (todas são clientes); top 10 contas = 21% da receita. Serve para perfil e estratégia, não para pontuar.

**Premissa a validar:** Prospecting usa 41% de chance (igual a deal novo em Engaging), porque nenhum deal fechado tem histórico de prospecção. Pode estar otimista.

## v2 — duas dimensões (decisão do Raphael, 2026-11-28)
- **Chance** (`chance`, `chance_tier`): Alta ≥ 35%, Média 15–34%, Baixa < 15%, Fora do ciclo = 0%. Vem só da idade.
- **Prioridade de ação** (`priority_score` 0–100 + nota A–E): receita esperada (chance × valor).
- **> 138 dias** (`flag_overdue`): nota E com sinalização e ação "Follow-up de reativação ou revisar a oportunidade".
- Explicações e ações são **regras fixas (templates)**, sem IA generativa no app. Stack: React + Next.js, local primeiro, Vercel depois.

## v3 — Classificação final: M1 Matriz Momento × Valor (escolhida em 2026-11-28)
Ver `03-simulacao-3-modelos.md`. Campos novos no `leads.json`: `momento`, `value_tier`, `grade` (pela matriz), `priority_rank` (ordem de atendimento: nota → momento → valor → receita esperada). `priority_score` (log da receita esperada) fica como informação. Distribuição: A 67 · B 112 · C 865 · D 925 · E 120.
