# Etapa 07 — Perfil de clientes, performance do time e sinais além do óbvio

> Projeto pessoal (não é ROI Ventures). 2026-11-28. "Hoje" do app = 2017-12-31.
> Código: `scoring/analise_perfil.py` → `data/processed/insights.json` · `scoring/backtest_sinais.py` → `data/processed/backtest_sinais.json`.
> Regra usada em tudo: **só chamo uma diferença de real quando ela passa num teste** (permutação ou backtest fora do tempo). O resto aparece no painel como contexto, com o tamanho da amostra, e nunca como "quem é melhor".

## Resumo em 6 linhas
1. **Não existe conta perdida nem conta sem negociação.** As 85 contas já compraram e têm deal aberto; 84 compraram nos últimos 30 dias. "Perfil de cliente" aqui é **recorrência e cross-sell**, não aquisição.
2. **73 das 85 contas nunca compraram a série GTK** (GTK 500, US$ 26,8 mil, o produto mais caro). É o maior espaço de cross-sell da base.
3. **70% da receita esperada do pipeline (US$ 441 mil de 630 mil) está em Prospecting do escritório Central**, e depende de uma chance de 41% que é uma premissa. Esse é o maior risco do forecast.
4. **Central tem 403 deals em Engaging presos entre 138 e 165 dias**, todos vindos do pico de engajamento de julho/agosto (595 engajamentos em julho, o dobro do normal). East e West têm **zero** Prospecting: o topo do funil deles está vazio.
5. **Win rate de vendedor, manager, escritório e setor é ruído** (teste de permutação). Ciclo de venda por vendedor é a única diferença real entre pessoas (18 a 78 dias).
6. **Nenhum sinal novo entra no score.** Recência, histórico de compras e sobrecarga de carteira foram testados sem vazamento e não melhoram a ordem (AUC 0,47–0,58, instáveis no tempo). Eles entram como **contexto** no card e nos painéis.

---

## 1. Contas: o que a base realmente é
| Pergunta | Resposta | Fonte |
|---|---|---|
| Contas com deal ganho | 85 de 85 | `insights.json › empresa` |
| Contas só com perdas (cliente perdido) | 0 | idem |
| Contas sem nenhuma negociação | 0 | idem |
| Contas com deal aberto | 85 de 85 | idem |
| Compraram nos últimos 30 dias | 84 (1 entre 31 e 90 dias) | idem |
| Deals abertos **sem conta** | 1.425 de 2.089 (68%) | idem |
| Top 10 contas | 21% da receita | idem |
| Maiores grupos (`subsidiary_of`) | Acme (5 contas, US$ 519 mil), Sonron (4, US$ 479 mil), Inity (3, US$ 341 mil) | `insights.json › grupos` |

**Conferência da análise anterior:** confirmado, as 85 contas têm ganhos. A divisão "ganhas × perdidas × ativas × sem negociação" pedida não existe no dataset. Como não dá para estudar churn ou aquisição, a pergunta útil passa a ser **o que a conta ainda não comprou**.

**Whitespace por série** (quantas contas nunca compraram): GTK **73**, GTX 0, MG 0. Toda conta já compra GTX e MG.

**Setor e porte não mudam o win rate** (61% a 65%, teste de permutação p = 0,97). Setor serve para filtro e segmentação de campanha, não para prever.

**Higiene de CRM:** 68% dos deals abertos não têm conta. Sem conta, o card não consegue mostrar histórico nem cross-sell. Isso vira alerta no card e métrica de manager.

## 2. Time: o que é real e o que é ruído
Teste: embaralho os resultados 500 vezes e comparo o spread (melhor − pior) real com o que aparece ao acaso.

| Nível | Win rate | Ciclo mediano (ganhos) |
|---|---|---|
| Vendedor (30) | spread 15 p.p., acaso até 20 p.p. → **ruído** (p = 0,37) | spread 60 dias, acaso até 59 → **real** (p = 0,03) |
| Manager (6) | spread 2 p.p. → **ruído** | spread 18 dias → limite (p = 0,05) |
| Escritório (3) | spread 1 p.p. → **ruído** | spread 7 dias → **ruído** |

Só 2 vendedores ficam fora do intervalo de 95% do win rate (Maureen Marcano 70%, Lajuana Vencill 55%). Com 30 vendedores testados, esperamos 1 a 2 por acaso, então **não é base para ranking**.

**Diferenças que são reais, mas por composição (não por habilidade):**
- **Ticket**: vem do mix de produto. Darcel Schlecht vende GTX Pro, tem ticket US$ 3,3 mil e 2,4× a receita do 2º colocado, porque também tem o maior volume (553 fechados).
- **Receita por escritório**: West US$ 3,57 mi, Central US$ 3,35 mi, East US$ 3,09 mi. Win rate é igual nos três (63%). A diferença é volume e ticket.

**Achados estruturais (os mais úteis para gestão):**
| Achado | Números |
|---|---|
| Central parou de converter prospect | 500 Prospecting, todos em Central (Melvin 296, Dustin 204). East e West: 0 |
| Central tem Engaging preso logo após o limite | 403 deals entre 138 e 165 dias, vindos do pico de julho (595 engajamentos vs ~280/mês) |
| East e West com funil de topo vazio | 0 prospects; Engaging novo caiu de ~250/mês para ~100 em nov e ~40 em dez |
| Vendedores sem carteira aberta | 3 vendem até dezembro mas têm 0 abertos (Donn Cantrell, Reed Clapper, Garret Kinder) e 5 cadastrados sem nenhum deal. **Capacidade ociosa** |
| Ciclo por vendedor | Elease Gluck 17,5 dias e Cecily Lampkin 18 dias vs Moses Frase 78 e Lajuana Vencill 72 |

**Sazonalidade (forte e consistente):** meses de fim de trimestre têm win rate de 79% a 83% (mar, jun, set, dez); os outros, 49% a 57%. Os deals perdidos se concentram no meio do trimestre. Como todos os deals abertos dividem o mesmo calendário, isso **não ordena deals**, mas é contexto para forecast da diretoria (próximo pico: março/2018).

## 3. Sinais além do óbvio: backtest sem vazamento
Dois testes, sempre usando só dados anteriores à data de corte:
- **A. Snapshot mensal** (mar a out/2017, 14.285 linhas): deals em Engaging no dia S; alvo = ganho em 90 dias. Olho principalmente a **janela viva (≤ 105 dias)**, onde a idade não separa mais e um sinal novo teria espaço para ajudar.
- **B. Fechados** (6.406 deals): sinal medido no mês do engage; alvo = ganhou ou perdeu.

AUC 0,50 = moeda. IC 95% por bootstrap.

| Sinal | A: janela viva | B: ganhou × perdeu | Veredito |
|---|---|---|---|
| Idade (referência) | 0,49 (já fora do jogo) | – | já está no score |
| Conta: nº de compras anteriores | 0,47 | 0,48 | ruído (levemente invertido) |
| Conta: win rate histórico | 0,49 | 0,47 | ruído |
| Conta: dias desde a última compra | 0,52 | 0,49 | ruído (84 de 85 contas compram todo mês) |
| Conta: já comprou este produto | 0,49 | 0,48 | ruído; produto novo na conta ganha um pouco mais (57% vs 52%) |
| Conta: outros deals abertos | 0,50 | 0,52 | ruído |
| Vendedor: carteira aberta | 0,58 | 0,52 | **instável**: 0,60 em jun/jul, 0,50 em ago a out |
| Vendedor: % carteira vencida | 0,56 | 0,50 | **instável**, mesmo padrão |
| Vendedor: win rate últimos 90 dias | 0,51 | 0,49 | ruído |
| Vendedor: vendas últimos 90 dias | 0,46 | 0,48 | ruído |
| Vendedor: capacidade (vendas 90d / carteira) | 0,52 | 0,48 | ruído |
| Vendedor: ciclo mediano | 0,49 | 0,53 | fraco; não ordena |
| Engage em mês de fim de trimestre | 0,57 | 0,53 | estável, mas é calendário (ver sazonalidade) |

**Teste decisivo da sobrecarga** (treino em mar a jun, teste em ago a out): curva de idade sozinha AUC 0,655 e 61,1% da receita no top 20%; idade + carteira do vendedor AUC 0,666 e 60,9%. **Não captura mais receita.** Fica fora do score.

## 4. O que entra no score
**Nada muda nos pesos.** M1 (Momento × Valor) continua igual e a paridade de 2.089 deals continua válida. Motivo: nenhum sinal novo passa nos dois testes e no teste fora do tempo. Colocar algo que é ruído no score tiraria a confiança no número.

**Ajustes de contexto propostos** (aparecem no card, não mexem em nota nem rank):
| Tag de contexto | Regra | Para quê |
|---|---|---|
| `cliente_recorrente` | conta com ganhos | "Conta compra desde {mês}, {n} compras, última há {d} dias" |
| `cross_sell_gtk` | conta nunca comprou GTK | sugere oferecer GTK 500 na conversa |
| `produto_novo_na_conta` | conta nunca comprou este produto | abordagem de expansão, não de recompra |
| `sem_conta` | deal sem conta | "Cadastre a conta para ver histórico" (já existe como alerta) |
| `prospect_sem_data` | Prospecting | "Chance de 41% é premissa: sem data de entrada" |

**Premissa a rever com o Raphael:** a chance de 41% em Prospecting carrega 70% da receita esperada. Opção conservadora: mostrar receita esperada de Prospecting separada nos painéis (já que é estimativa), sem mudar a nota.

## 5. Métricas por visão
Fonte única: `data/processed/insights.json` (pode ir para `solution/src/data` via `npm run data` quando a UI precisar).

**Vendedor (só a própria carteira)**
- Carteira: abertos por nota (A–E) e por momento; receita esperada viva (sem vencidos).
- Hoje: lista por `priority_rank` com o porquê do card.
- Vencidos > 138 dias: quantidade e ação (reativar ou revisar).
- Meu ciclo mediano vs. o do time (é a única comparação entre pessoas que é real).
- Meu win rate com amostra e intervalo ("63%, 553 deals, dentro do esperado").
- Ticket e mix de produto; vendas no trimestre.
- Contas da carteira com cross-sell GTK em aberto.

**Manager (só o time)**
- Por vendedor: abertos, % vencidos, receita viva, ciclo, ticket, win rate com IC. Sem ranking por win rate.
- Alertas: vendedor com carteira zerada (capacidade ociosa), vendedor com > 80 abertos (sobrecarga, como alerta operacional), deals sem conta.
- Prospects parados (Central: 500) e Engaging preso no limite (138–165 dias).
- Fluxo de entrada: engajamentos novos por mês.

**Diretoria (tudo, só leitura)**
- Por escritório: receita, win rate, ticket, ciclo, receita viva, % vencidos, prospects.
- Concentração: top 10 contas (21%) e grupos (Acme, Sonron, Inity).
- Whitespace GTK: 73 contas.
- Risco do forecast: receita esperada separada em "Engaging (curva medida)" e "Prospecting (premissa)".
- Sazonalidade: win rate por mês de fechamento, com destaque para fim de trimestre.
- Higiene: % de abertos sem conta por escritório.
- Capacidade: 8 vendedores sem carteira aberta.

## 6. Limitações
- Dataset sintético: sem atividades, e-mails ou contatos, que seriam os sinais reais num CRM.
- 68% dos abertos sem conta reduzem o alcance dos sinais de conta (cobertura de 68 a 76% no backtest).
- Prospecting não tem data de entrada, então não entra nos backtests de snapshot.
