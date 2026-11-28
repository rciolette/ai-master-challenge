# Process log · Etapa 2 — Modelo de scoring (2026-11-28)

**Pedido do Raphael:** "Veja os dados que temos. Precisamos cruzar as oportunidades, classificar de acordo com os dados obtidos e definir um lead scorer para esses leads baseado nos dados obtidos de cada um."
**Ferramenta:** Claude (Claude Code em thread de projeto), Python/pandas.

## Iterações
1. **Limpeza e cruzamento**: GTXPro → GTX Pro, technolgy → technology; join pipeline + times + produtos + contas. Todas as chaves batem (0 órfãos).
2. **Hipótese 1 (a da análise anterior): score por vendedor × produto + atributos da conta.** Modelo aditivo de log-odds com suavização bayesiana. Backtest: AUC ~0,50. **A IA errou ao tratar o spread 47–81% como sinal**; teste de permutação mostrou que é ruído. Hipótese descartada.
3. **Hipótese 2: idade do deal.** Primeira tentativa usou duração dos deals fechados, mas isso é vazamento (duração só existe depois de fechar). Corrigido para **snapshots mensais** do pipeline com alvo "ganho em 90 dias". AUC 0,63–0,73.
4. **Curva fina (15 dias) vs 4 faixas fixas**: curva fina teve AUC melhor (0,63–0,73 vs 0,56–0,72). Ficou a curva fina.
5. **Score final** = chance × valor, em percentil; faixas quente/morno/frio/zumbi.

## Decisões tomadas
- Atributos não pesam no score, aparecem só como contexto.
- "Hoje" = 2017-12-31; horizonte de 90 dias.
- Conta ausente não penaliza: todo deal fechado tem conta, então não há histórico para medir o efeito. Ausência é ~68% em todas as faixas (checado). Vira alerta de higiene de CRM.

## Pendentes com o Raphael
Ver resumo na thread (zumbis, Prospecting, peso do valor, uso de IA generativa).

## Iteração 6 — feedback do Raphael (2026-11-28)
**Prompt (resumo fiel):** zumbis = frios mas visíveis para estratégia; Prospecting ranqueado por prioridade; valor é métrica essencial e deve pesar; IA generativa só para construir e padronizar; classificar só abertos; fechados e contas como referência interna e perfil de cliente; sugestão de notas A, B, C, D, E com cores.
**O que mudou:** notas A–E com cor e ação; score em escala log de receita esperada com limites fixos; ação diferente para Prospecting ("engajar") e Engaging ("fechar"); arquivo de referência de contas.
**Testado:** soma ponderada 60% valor + 40% momento vs chance × valor. A multiplicativa venceu em receita capturada (61–64% vs 48–61%), e já dá peso forte ao valor. Ficou a multiplicativa.
**Checado e descartado como fator de score:** perfil da conta (porte, receita, setor, país): win rate 58–75% só em países com n pequeno, 61–65% no resto; ticket médio quase igual por porte. Mantido como contexto.
**Primeira tentativa de corte (A ≥ 80)** deixou só 7 deals em A, porque a escala fixa é ancorada no GTK 500. Ajustado para A ≥ 75.

## Iteração 7 — duas dimensões
Pedido: separar chance e prioridade de ação; sinalizar > 138 dias com follow-up/revisão; sem IA generativa no app. Feito em `score.py` (campos chance_tier, priority_score, flag_overdue).

## Iteração 8 — variantes sugeridas pelo Raphael (backtest_variantes.py)
Média dos 3 snapshots, top 20%:
| Modelo | Win rate | Receita capturada |
|---|---|---|
| Atual: curva de idade × preço de tabela | 35,6% | 62,3% |
| Curva × valor médio ganho por produto | 35,5% | 62,2% |
| Curva × valor médio ganho vendedor×produto | 35,6% | 62,1% |
| Acima/abaixo do prazo médio dos ganhos (~51d) × preço | 33,4% | 59,4% |
Conclusão: valor médio ganho tem correlação 1,00 com o preço de tabela (mesma informação). Prazo médio é uma versão mais grossa da curva e piora. Modelo mantido; prazo médio de ganho (~51d) e de perda (~38d) e ticket médio ganho entram como contexto na tela. Desconto do Prospecting não é testável (nenhum deal fechado tem histórico de prospecção): regra de negócio.

## Iteração 9 — simulação de 3 modelos (simulacao_3_modelos.py)
Pedido: 3 modelos com camadas condicionais por etapa, negociação primeiro, E só para Prospecting fraco.
**Erro meu corrigido:** no backtest, o M3 usava o estágio final (Won/Lost) do deal em vez do estágio na data do snapshot, então tratava todos como "não Engaging" (nota A com 0% de win). Corrigido com a coluna `stage_now`.
Resultado: os 3 empatam em receita no top 20% (~62%); M1 tem notas monotônicas (A 34% → D 1%). Recomendado M1. Detalhe em `03-simulacao-3-modelos.md`.

## Iteração 10 — M1 aplicado no score.py
Raphael escolheu o M1 no card de decisão. Implementado com ordem de atendimento `priority_rank` e ações por momento (vencido = follow-up ou revisar; janela fechando = decidir na semana; E = engajar em lote).
