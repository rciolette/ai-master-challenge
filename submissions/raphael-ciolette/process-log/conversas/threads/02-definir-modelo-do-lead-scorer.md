# Thread: Definir modelo do lead scorer

> 28/11/2026, 15:18–15:54 (Brasília). Mensagens do Raphael literais; respostas do agente resumidas fielmente. As mensagens do Raphael enviadas no chat do projeto e repassadas pelo orquestrador estão no [export do chat](../orquestrador/02-export-chat-projeto.md) (15:36, 15:46, 15:50). Entregas: [`docs/02-modelo-scoring.md`](../../../docs/02-modelo-scoring.md), [`docs/03-simulacao-3-modelos.md`](../../../docs/03-simulacao-3-modelos.md), [`process-log/02-modelo-scoring.md`](../../02-modelo-scoring.md), `scoring/score.py`. Prints relacionados: 15.

**15:18 · Raphael** (com os 5 CSVs)
> Veja os dados que temos.
> Precisamos cruzar as oportunidades, classificar de acordo com os dados obtidos e definir um lead scorer para esses leads baseado nos dados obtidos de cada um.

**15:18–15:21 · Agente** — Checklist: cruzar e limpar dados, propor modelo explicável, backtest nos fechados, faixas, registrar no process log.

**15:21 · Agente** — Modelo v1 validado, derrubando a hipótese da análise anterior:
- Vendedor, produto, conta, setor e vendedor × produto **não preveem** (AUC 0,48–0,51). O spread 47–81% de vendedor × produto aparece igual com os resultados embaralhados: é ruído, "justamente o que um baseline gerado por IA usaria".
- A **idade do deal** prevê: 37–46% até 105 dias; 6–19% entre 106 e 138; 0% depois.
- Score = chance pela idade × valor do produto, em percentil 0–100; cada deal com o porquê (idade, chance, valor, histórico do vendedor só como contexto, alerta de conta faltando).
- Backtest com o pipeline reconstruído por mês: top 20% ganha 35–50% contra 23–32% (só valor) e captura ~62% da receita contra 48%.
- Faixas: quente 269, morno 128, frio 401, zumbi 1.291. Pede 4 decisões (zumbis, Prospecting 41%, valor linear ou log, IA generativa).

**15:36 · Orquestrador → agente** — Repassa as respostas do Raphael: zumbis como frios e visíveis; Prospecting ranqueado; valor pesa forte; IA generativa só para padronizar/documentar; só abertos recebem nota (fechados e contas como referência interna); notas A–E com cor. Pede honestidade onde o sinal é ruído.

**15:38 · Agente** — Notas A–E aplicadas aos abertos. Fatores: (1) valor pesa mais (US$ 55 a 26.768; valor ganho ≈ tabela, mediana 1,00); (2) momento (idade); (3) score = chance × valor. **Testou 60% valor + 40% momento: a multiplicação capturou mais receita (61–64% contra 48–61%).** Perfil da conta não diferencia (win rate 61–65% por porte, receita e setor); as 85 contas já têm ganhos; perfil vira `leads_accounts.json` (referência, sem peso). Distribuição: A 179, B 118, C 272, D 229, E 1.291. Pergunta sobre os 41%.

**15:39 · Orquestrador → agente** — Repassa decisões da thread de regras: separar chance e prioridade de ação, sinalizar +138 dias com "follow-up ou revisar", Next.js, sem IA generativa, local primeiro.

**15:39 · Agente** — Duas dimensões no `leads.json`: **chance** (Alta/Média/Baixa/Fora do ciclo) e **prioridade** (score 0–100 com nota e cor). +138 dias com `flag_overdue`. Achado: 152 deals com chance Alta e nota D (baratos, para tocar em lote).

**15:46 · Orquestrador → agente** — Pede teste de: valor médio ganho (por produto ou vendedor × produto), prazo médio de ganho × perda, e desconto em Prospecting.

**15:46 · Agente** — Nenhuma variante melhora (top 20%): atual 35,6% / 62,3%; valor médio por produto 35,5% / 62,2%; por vendedor × produto 35,6% / 62,1%; corte no prazo médio (~51 dias) 33,4% / 59,4%. Valor médio tem correlação 1,00 com o preço; o prazo já está na curva de idade em faixas de 15 dias. Viram contexto na tela. O desconto de Prospecting não é testável (nenhum fechado tem histórico de prospecção): sugere ~20%. Registrado em `scoring/backtest_variantes.py`.

**15:50 · Orquestrador → agente** — Pede simulação de 3 modelos com as regras do Raphael (negociação primeiro, camadas por etapa, E só para o Prospecting mais fraco) e reposicionar os +138 dias.

**15:52 · Agente** — Os 3 empatam em receita (~62%). Win rate A/B/C/D: M1 34/31/20/1%; M2 34/31/1/–; M3 34/27/26/17%. Distribuição M1: A 67, B 112, C 865, D 925, E 120. M2 põe 1.378 deals em C ganhando 1%; M3 põe 213 Prospecting em B acima de deals em negociação. No M1, os +138 dias vão 563 para C (valor alto) e 728 para D, todos com alerta; E só com os 120 Prospecting de MG Special. Card de decisão: **Raphael escolhe o M1** (15:53).

**15:54 · Agente** — M1 aplicado no `score.py`: cada deal com nota, momento, faixa de valor e `priority_rank` 1..2.089. Nº 1: GTK 500 há 95 dias em negociação; último: Prospecting de MG Special. Vencidos com "follow-up de reativação ou revisar"; janela 106–138 com "decidir nesta semana".
