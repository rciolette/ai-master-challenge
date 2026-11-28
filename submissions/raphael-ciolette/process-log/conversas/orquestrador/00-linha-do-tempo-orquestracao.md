# Linha do tempo da orquestração — 28/11/2026 (horário de Brasília)

Registro do chat do orquestrador (Claude, no projeto "Ai Master - 003"), que coordena os agentes.

| Hora | Raphael pediu / decidiu | Orquestrador / agentes | Resultado |
|---|---|---|---|
| 15:05 | Ler o README, o guia de submissão e as regras. Escolheu o 003 | Thread "Analisar regras do challenge 003" | Resumo: entregáveis, o process log é obrigatório e a armadilha é ficar parecido com a resposta da IA |
| 15:15 | Hospedar na Vercel com dados do Kaggle | Proposta: CSVs no repo, um script gera o JSON e o Next.js lê | Arquitetura sem banco aprovada |
| 15:18 | Enviou os 5 CSVs e pediu para cruzar e criar o lead scorer | Thread "Definir modelo do lead scorer" | Vendedor × produto é ruído. O sinal real é a idade do deal (0% de ganho acima de 138 dias) |
| 15:36 | Zumbis = frios, Prospecting ranqueado, o valor pesa e notas A–E com cor | Modelo ajustado | Score = chance × valor, em notas A–E |
| 15:39 | Separar chance de prioridade. Stack Next.js. Sem IA generativa no app | Repassado ao agente do modelo | Duas dimensões separadas e alerta para mais de 138 dias |
| 15:46 | Usar o valor médio dos ganhos e o prazo médio? | Backtest das variantes | Nenhuma melhora. O modelo foi mantido |
| 15:50 | Simular 3 modelos, com negociação primeiro e E só para Prospecting fraco | Simulação M1/M2/M3 | **Escolheu o M1** (matriz momento × valor), com a letra monotônica |
| 16:02 | Tags dos cards, kanban, acessos e multiagentes | Thread "Definir tags dos cards e arquitetura" | Spec de tags, kanban, acessos e índice de docs |
| 16:05 | Fork criado | Thread "Configurar branch" | Branch `submission/raphael-ciolette` |
| 16:08 | Manager vê o time. Sem login. Sugestão de API do Kaggle | Correção: o pipeline tem `sales_agent`. A API do Kaggle exige token | CSVs (CC0) no repo e seletor "Ver como…" |
| 16:09 | **Vendedor vê só os próprios deals** | Spec simplificada | Uma regra de acesso por perfil |
| 16:10 | Nome raphael-ciolette e seguir as regras à risca | Onda 1: Dados&Score + Design system em paralelo | Paridade TS×Python 2.089/2.089 e cards A–E |
| 16:17 | Visão do app (início, KPIs, sidebar e painéis) | Proposta núcleo vs. extras. Etapa "promessa de pagamento" descartada | MVP primeiro |
| 16:20 | Heurísticas explicáveis > ML. Analisar clientes e time | Thread "Analisar perfil de clientes" | Score inalterado. Insights: cross-sell GTK, risco do forecast e East/West sem prospects |
| 16:21 | Tirar prints de todas as telas | Regra fixa para todos os agentes | — |
| 16:24 | MVP para testar na Vercel, sem PR | Thread "Construir MVP" | 4 páginas, kanban e painéis |
| 16:27 | — | Um agente abriu um PR por engano e uma branch extra | PR fechado e trabalho trazido para a branch oficial (aprovado pelo Raphael) |
| 16:32–16:41 | Limpar as branches (prints 02–04) | Orientação no GitHub Desktop | Uma única branch de trabalho |
| 16:36 | Revisor + deploy | Threads "Revisar MVP" e "Configurar deploy" | 4 bugs corrigidos, README rascunhado |
| 16:38–16:58 | Configuração da Vercel (prints 05–11) | Diagnóstico: o import só enxerga a main. Erro NEXT_NO_VERSION esperado | Branch tracking + root dir + push = build OK |
| 16:59 | — | — | **No ar: https://ai-master-challenge-ten.vercel.app** |
| 17:01 | LinkedIn + síntese das decisões | `process-log/decisoes-do-raphael.md` | — |
| 17:03 | Revisão geral na máquina local | Prompt de revisão em 6 etapas (print 12) | Sessão local do Claude Code |
| 17:09 | Etapa 1 de conformidade (print 13) | Recomendação: corrigir 2, 5 e 6 agora; 1, 3 e 4 com a voz do Raphael | Nada desclassifica |

## Prints
- 01: estrutura de dados do README do desafio
- 02–04: limpeza das branches (GitHub e GitHub Desktop)
- 05–11: configuração do deploy na Vercel, do erro ao build na branch certa
- 12: nova sessão do Claude Code para a revisão
- 13: resultado da Etapa 1 da revisão (conformidade)

## Onde o julgamento humano mudou o rumo
- Exigiu evidência e método antes de construir (análise antes da execução).
- Prioridade para quem está em negociação e camadas condicionais por etapa, o que levou ao M1.
- Escolheu restringir o vendedor aos próprios deals, simplificando os acessos.
- Cortou escopo: sem etapa de "promessa de pagamento" e sem IA generativa no app.
- Disciplina de entrega: uma branch só, nenhum PR durante os testes, prints de tudo.

## Prints adicionais (14–18)
- 14: início do chat, com a leitura das regras e as 3 decisões iniciais (stack, IA no app, URL)
- 15: envio dos CSVs, modelo v1 (a idade do deal derruba vendedor × produto) e o agente de dados em TS (paridade 2.089/2.089)
- 16: insights da análise de clientes e do time, o PR aberto por engano e a aprovação para levar o trabalho à branch oficial
- 17: import da Vercel, em que o seletor de Root Directory só enxerga a main
- 18: Branch Tracking salvo e Redeploy, momento em que foi identificado que o redeploy reconstruiria a main

## Prints adicionais (19–21)
- 19: sessão local do Claude Code na revisão, etapa 2 (rodar local)
- 20 (18:09): as duas sessões locais em paralelo, Revisão (etapa 11) e Identidade visual (etapa 12)
- 21 (18:36): o chat do orquestrador (pedido da conferência geral), a sessão de Revisão no ponto 10 e a de Identidade visual na etapa 12

## Prints dos prompts do Raphael (22+)
- 22 (19:09): os prompts iniciais que abriram as sessões locais de Revisão (etapa 11) e Identidade visual (etapa 12), lado a lado
- 23 (19:19): quatro painéis: o orquestrador, a thread de conferência, as sessões de Revisão e Identidade visual fechando a evidência (resumos em `sessoes-locais/`) e uma sessão nova, "Lead Scorer v1 resumo", lendo os históricos da v1 de quinta-feira
- 24 (20:40): a sessão local de pré-PR com o veredito ENVIAR, depois dos exemplos por nota e do ajuste "dataset fictício" nas Limitações (commit `3fb0352`)
