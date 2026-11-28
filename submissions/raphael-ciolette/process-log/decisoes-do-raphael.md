# O que eu adicionei que a IA sozinha não faria

> Versão enxuta (28/11, 18:55): só decisões minhas, cada uma com o que a IA tinha proposto e a prova. Revisão final do texto: Raphael, antes da PR.

## Decisões que mudaram o modelo

| O que eu decidi | O que a IA tinha proposto | Efeito | Prova |
|---|---|---|---|
| Testar todo sinal antes de usar | Usar o spread de 47–81% de win rate entre vendedor e produto | Teste de permutação: era ruído. Só a idade do deal entrou no score; o resto virou contexto | process-log/02 |
| Só deals abertos recebem nota | Pontuar o dataset inteiro | Foco no que o vendedor ainda pode trabalhar | docs/02 v1 |
| Deals com +138 dias ficam visíveis, com ação | Faixa "Zumbi" com 0% e fora da lista | 1.291 deals que inflam o pipeline viram decisão: Reativar ou Encerrar | docs/02, docs/03 |
| Prospecting também é ranqueado | Sem ordem para quem não tem data | Os 500 deals do Central entram na fila | docs/02 v1 |
| Perguntei se valor médio ganho e prazo médio melhoravam | Só preço de tabela | Testado: não melhoram. Viraram contexto na tela | process-log/02, iteração 8 |
| 3 modelos com camadas por etapa, negociação primeiro, E só para Prospecting de baixo valor | Score contínuo | Escolhi o M1: a única opção em que a letra é confiável (win rate cai de A 34% para D 1%) | docs/03 |
| 41% de chance em Prospecting fica como premissa explícita, mostrada separada | Tratar como dado | Não há histórico de prospecção para medir; 70% do esperado depende disso | README, Limitações |

## Decisões de produto

| O que eu decidi | Antes | Por quê | Prova |
|---|---|---|---|
| Cada card mostra uma palavra de ação (Fechar, Decidir agora, Avançar, Reativar, Engajar, Nutrir, Encerrar) | Tags de prazo: "Vencido +24d", "Janela · faltam 0d" | O vendedor precisa saber o que fazer, não quantos dias passaram | process-log/11, ponto 7 |
| Vendedor vê só os próprios deals; manager, o time; diretoria, tudo em leitura | Vendedor via o escritório inteiro | Uma regra de acesso por perfil; Vendas e Relatórios seguem a mesma regra | process-log/11, ponto 8 |
| Ao fechar, o vendedor registra produto, data, dificuldade (ganho) ou objeção (perda) | Só valor e motivo | Melhoria de processo pensando no médio e longo prazo: o dataset não diz por que se ganha ou perde. Com esse registro, a revisão do pipeline e as métricas passam a mostrar onde o time ganha com esforço e por que perde, e o score pode ser recalibrado com dado real | process-log/11, ponto 6; Recomendação 7 do README |
| Filtros aplicados com consciência: cada filtro vale só onde faz sentido (nota e ação filtram os abertos; Ganho e Perdido continuam visíveis) | Filtrar por nota esvaziava as colunas fechadas | Filtro que esconde o que não devia leva a decisão errada. O vendedor planeja a semana sem perder de vista o que fechou | process-log/11, ponto 4 |
| Rotina diária com data simulada no calendário do dataset e regras de encerramento desligadas por padrão | "Hoje" fixo em 31/12/2017 | Automação que move deal sozinha só com quem decide ligando | process-log/11, ponto 9 |
| Sem IA generativa dentro do app | — | A explicação de cada nota é regra fixa e auditável | README |
| Sem etapa "promessa de pagamento" | Sugestão de nova etapa | Manter as 4 etapas do dataset | linha do tempo, 16:17 |

## Como organizei o trabalho com IA

- Orquestrador + agentes com papéis, cada um numa área do repositório. Quando os agentes criaram branches e abriram PR por conta própria, travei: uma branch só, PR só no final.
- Identidade visual numa sessão separada da revisão, com arquivos separados, para as duas trabalharem ao mesmo tempo sem colidir.
- Diagnóstico do deploy: o import da Vercel só enxergava a `main`; resolvi com Branch Tracking + Root Directory digitado.
- Mantive os prints originais e o histórico do git quando tirei a nota interna dos textos: evidência vale mais que estética.
