# 07 — Perfil de clientes, performance do time e sinais além do óbvio

> 2026-11-28. Resultado: [`docs/07-perfil-clientes-e-time.md`](../docs/07-perfil-clientes-e-time.md).

## O que foi pedido (Raphael)
- Começar simples e iterar (dica do README: RevOps quer algo útil, não ML perfeito). Explicabilidade ganha de XGBoost sem interface.
- Ir além das features óbvias (stage, tempo, porte, produto, vendedor): estudar contas ganhas, ativas, perdidas e sem negociação; performance e perfil de vendedor, manager e escritório.
- Score por regras heurísticas, com o "porquê" de cada deal e foco no uso real do vendedor. Filtros por vendedor, manager e região.
- Não criar etapa de "promessa de pagamento" (era só sugestão). Não construir UI.
- Tirar prints das telas e saídas usadas.

## O que a IA fez
1. Conferiu a afirmação anterior sobre contas: **confirmada** (85/85 com ganho, 85/85 com aberto, 0 só com perdas, 0 sem negociação). A segmentação pedida não existe no dataset; trocamos por recência, recorrência e whitespace de produto.
2. `scoring/analise_perfil.py`: perfil por vendedor, manager, escritório, conta, grupo e setor → `data/processed/insights.json`. Teste de permutação (500×) para separar diferença real de ruído e intervalo de Wilson por vendedor.
3. `scoring/backtest_sinais.py`: 13 sinais novos sem vazamento (só dados anteriores ao corte), em dois testes: snapshot mensal com alvo "ganho em 90 dias" (olhando a janela viva ≤ 105 dias) e fechados ganho × perdido.
4. `scoring/backtest_sinais_estabilidade.py`: AUC por corte e teste treino mar–jun / teste ago–out para os sinais que pareciam bons.

## Onde a IA quase errou (e corrigiu)
- **Sobrecarga do vendedor parecia sinal** (AUC 0,58 na janela viva, win rate 54% com ≤ 40 abertos vs 35% com > 80). Quebrando por corte, o efeito some de ago a out (0,50) e, fora do tempo, não captura mais receita (60,9% vs 61,1% só com idade). Era efeito do período (carteiras crescendo enquanto a taxa de ganho caía), não do vendedor. **Ficou fora do score.**
- **"Engage em mês de fim de trimestre"** também parecia sinal (0,57). Investigando, é sazonalidade do fechamento: meses de fim de trimestre têm win rate de 79–83% contra 49–57% nos outros. Como todos os abertos dividem o mesmo calendário, não serve para ordenar deals; virou contexto de forecast.
- Bug no script (`profile` quebrava ao agrupar por conta porque a coluna de agrupamento sai do DataFrame). Corrigido.

## Achados que viram produto
- 70% da receita esperada está em Prospecting do Central e depende da premissa de 41% → separar nos painéis.
- Central: 500 prospects parados e 403 Engaging presos em 138–165 dias (pico de julho). East/West: 0 prospects.
- 73 de 85 contas nunca compraram GTK → tag de cross-sell no card.
- Win rate de vendedor/manager/escritório/setor = ruído; ciclo por vendedor = única diferença real.
- 8 vendedores sem carteira aberta (capacidade ociosa).

## Decisões propostas (aguardando Raphael)
- **Score não muda** (M1 e paridade 2.089/2.089 intactos). Sinais novos entram só como tags de contexto no card.
- Painéis: métricas por visão na seção 5 do doc; win rate sempre com amostra e intervalo, sem ranking.
- Rever a premissa de 41% em Prospecting ou só mostrar separada.

## Evidências
- Saídas completas: [`outputs/07-backtest_sinais.txt`](outputs/07-analise/07-backtest_sinais.txt), [`outputs/07-teste-fora-do-tempo.txt`](outputs/07-analise/07-teste-fora-do-tempo.txt), [`outputs/07-analise_perfil.txt`](outputs/07-analise/07-analise_perfil.txt)
- Prints: [`screenshots/07-backtest_sinais.png`](screenshots/07-analise/07-backtest_sinais.png), [`screenshots/07-teste-fora-do-tempo.png`](screenshots/07-analise/07-teste-fora-do-tempo.png), [`screenshots/07-analise_perfil.png`](screenshots/07-analise/07-analise_perfil.png)
- Dados gerados: `data/processed/insights.json`, `data/processed/backtest_sinais.json`
