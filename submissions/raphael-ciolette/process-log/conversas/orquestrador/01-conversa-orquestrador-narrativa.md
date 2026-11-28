# Conversa com o orquestrador: narrativa do processo

Challenge 003, Lead Scorer. Raphael Ciolette, 28/11/2026, das 15h05 às 18h50 (horário de Brasília).
Ferramentas: um projeto no Claude com um orquestrador e agentes em threads separadas, Claude Code, GitHub, GitHub Desktop e Vercel.

---

## 1. Entender o desafio antes de executar
**Pedido:** ler com atenção o README, o guia de submissão e as regras. A escolha foi o 003, porque eu já trabalho com lead scoring há meses e desenvolvimento de sistemas é a minha habilidade mais treinada.

**O que saiu:**
- O desafio pede uma ferramenta que rode de verdade, para o vendedor abrir na segunda-feira de manhã.
- O score não pode ser só uma ordenação por valor, e cada score precisa explicar o porquê.
- O process log é obrigatório. Sem ele, a submissão é desclassificada.
- A armadilha: os avaliadores já rodaram o brief no Claude, no GPT e no Gemini. Uma entrega parecida com a resposta crua da IA não pontua.

**Decisão:** trabalhar em etapas, com análise antes de construir.

## 2. Infraestrutura dos dados
**Discussão:** como usar os dados do Kaggle num app hospedado na Vercel?

**Embasamento:** o dataset é pequeno (cerca de 8.800 deals) e a licença é CC0.

**Decisão:**
- Os CSVs ficam versionados no repositório.
- Um script Python limpa os dados e calcula o score, gerando um JSON.
- O app Next.js lê esse JSON. Não há banco de dados nem credencial.

Depois eu sugeri a API do Kaggle. A contra-argumentação foi que ela exige o token pessoal de quem faz a chamada, o que quebraria o "abre sem login" para o avaliador. A API ficou só como script opcional para atualizar os dados.

## 3. Análise dos dados: o primeiro insight forte
**Os 4 primeiros achados:**
- A taxa de ganho fica perto de 63% em todo recorte simples: setor, região, produto e porte. É um dataset sintético, com sinal fraco.
- Vendedor × produto parecia variar de 47% a 81%. Mas um **teste de permutação** (embaralhar os resultados) gerou o mesmo spread, então é ruído. Esse é justamente o "sinal" que um baseline gerado por IA usaria.
- **O que prevê de verdade é a idade do deal.** Até 105 dias, a chance de ganho fica entre ~37% e 46%. Entre 106 e 138 dias, cai para 6% a 19%. Acima de 138 dias, é 0%.
- 81% dos deals em Engaging já passaram de 138 dias, ou seja, o pipeline está cheio de deals "zumbis". 68% dos deals abertos não têm conta associada, e há erros de digitação (`GTXPro`, `technolgy`).

**Dificuldade:** a hipótese inicial (vendedor × produto) era intuitiva e estava errada. A validação estatística derrubou essa hipótese.

## 4. Construção do modelo de score
**Minhas definições:**
- Os zumbis são frios: não são prioridade, mas continuam visíveis para estratégia.
- Os deals em Prospecting também precisam ser ranqueados.
- O valor é métrica essencial e precisa pesar.
- A IA generativa entra só na construção e na documentação, não no app.
- Só os deals abertos recebem a classificação. Os deals fechados e as contas servem de referência interna.
- Sugeri as notas A, B, C, D e E, cada uma com uma cor.

**v1:** score = chance pela idade × valor do produto, convertido em percentil. No backtest com o pipeline reconstruído mês a mês, os 20% do topo ganham de 35% a 50% dos deals, contra 23% a 32% quando se ordena só por valor. E capturam ~62% da receita, contra 48%.

**Pedido seguinte:** separar a chance da prioridade de ação, e sinalizar os deals com mais de 138 dias com a sugestão "follow-up ou revisar". As duas dimensões foram separadas. A separação mostrou 152 deals com chance alta e nota D (deals baratos), que vale a pena tocar em lote.

**Minha pergunta:** usar o valor médio dos ganhos e o prazo médio de ganho vs. perda?
**Teste:** nenhuma variante melhorou.
- O valor médio dos ganhos tem correlação de 1,00 com o preço de tabela.
- Um corte único no prazo médio (~51 dias para ganhos, ~38 para perdas) perde informação e piora o resultado em relação à curva de idade.
Os dois números viraram **contexto na tela**, sem peso no score.

## 5. Simulação de 3 modelos de classificação
**Pedido:**
- Priorizar quem já está em negociação.
- Camadas condicionais por etapa.
- Nota E só para o Prospecting mais fraco.
- Uma ordem de prioridade dentro de cada etapa.

| Modelo | Ideia | Problema |
|---|---|---|
| **M1** Matriz momento × valor | Momento (no ciclo / janela fechando / vencido / prospecção) × faixa de valor | Nenhum: a taxa de ganho cai de A para D (34% → 31% → 20% → 1%) |
| M2 Etapa estrita | Engaging só em A–C, Prospecting só em D–E | 1.378 deals na nota C ganhando 1% |
| M3 Score contínuo | Chance × valor com desconto para Prospecting | 213 deals em Prospecting acima de deals em negociação |

**Decisão: M1.** Os três empatam em receita (~62% no top 20%), mas só no M1 a letra é confiável.

Distribuição final: A 67, B 112, C 865, D 925 e E 120. A nota E ficou só com o Prospecting de MG Special. Cada deal ganhou um `priority_rank` de 1 a 2.089.

## 6. Tags, kanban, acessos e arquitetura
**Tags definidas:**
- Nome do deal: a empresa. Quando falta a conta, aparece "Conta não informada" com o `#id`.
- Nota A–E com cor. As cores passaram por teste de contraste WCAG.
- Prazo: Em dia, Atenção, Janela, Vencido e Prospecção.
- Ação: Fechar, Follow-up, Decidir nesta semana, Reativar, Revisar ou encerrar, Engajar.

**Acessos (houve discussão):**
1. Eu achava que os deals não estavam ligados a um vendedor. O orquestrador mostrou que a coluna `sales_agent` está preenchida em 8.800 de 8.800 deals.
2. Primeiro decidimos que o vendedor veria o escritório inteiro.
3. **Decisão final:** o vendedor vê só os próprios deals, o manager vê o time dele e a diretoria vê tudo, só em leitura.

**Sem login:** a primeira tela é um seletor "Ver como…", documentado como simulação de perfis.

**Achados que afetaram o app:**
- O "hoje" do app fica fixo em 31/12/2017. Com a data real, todos os deals apareceriam como vencidos.
- Os 500 deals de Prospecting estão todos no escritório Central.

## 7. Multiagentes e execução
**Estrutura:** um orquestrador (o chat do projeto) e agentes em threads separadas, todos na mesma branch:
- Dados & Score
- Design system & Cards
- Análise de clientes
- MVP / Páginas
- Revisor
- Deploy

**Onda 1:**
- A regra M1 portada para TypeScript dá resultado igual ao Python nos 2.089 deals (teste de paridade).
- Design system com as notas A–E.

**Análise de clientes e time (o score não muda):**
- 73 das 85 contas nunca compraram GTK, o produto mais caro: oportunidade de cross-sell.
- 70% da receita esperada depende de Prospecting do Central. Isso é risco de forecast, porque a chance de 41% é uma premissa.
- East e West não têm nenhum prospect, então o topo do funil deles está vazio.
- A diferença de win rate entre vendedores é ruído. A diferença real é o ciclo, que vai de 18 a 78 dias.

**MVP:** Início com KPIs, faixa A–E e lista por nota; kanban com arrastar, editar, ganho e perda; painéis de time e diretoria; página "Como funciona". Há 20 testes.

**Revisor:**
- 4 bugs corrigidos: Esc não fechava o modal, os filtros não limpavam ao trocar de perfil, Prospecting podia ir direto para Ganho, e o aviso de confirmação sumia cedo.
- README rascunhado.

## 8. Dificuldades operacionais (e como resolvemos)
- **Agentes fora da regra:** um agente abriu um PR em rascunho e outros criaram branches `claude/...`. O orquestrador mandou fechar o PR e trazer o trabalho para a branch oficial. A regra "uma branch só, PR só com pedido explícito" ficou registrada na memória do projeto e no CLAUDE.md.
- **Branch local antiga no GitHub Desktop:** havia uma `submission/raphael-ciolette` local, vazia e com a opção "Publish branch". Apagamos a local e fizemos checkout da `origin/...`.
- **Vercel:**
  - O import só enxerga a main, então a pasta da solução não aparecia.
  - O primeiro deploy falhou com `NEXT_NO_VERSION`. Era esperado, porque saiu da main e da raiz do repositório.
  - A solução: Branch Tracking em `submission/raphael-ciolette`, Root Directory em `submissions/raphael-ciolette/solution`, e um push para disparar o build.
  - URLs de deploy com hash são protegidas por login. A URL pública é **https://ai-master-challenge-ten.vercel.app**.
- **Limites do ambiente:** os agentes na nuvem não acessam `vercel.app` nem o meu computador. Os prints do app no ar e a revisão local passaram a ser feitos por mim, com o Claude Code local.

## 9. Revisão final
- **Etapa 1, conformidade (17:09):** nada desclassifica. As pendências levantadas (URL e Setup no README, etapa 10 no índice, prints das conversas) foram resolvidas no commit `bd54361` e nos prints deste diretório.
- **Revisão ponto a ponto no app publicado (17:17–19:15)**, numa sessão local do Claude Code: tela de acesso por perfil, Pipeline com ficha do deal, filtros que não escondem os fechados, **palavras de ação no lugar das tags de prazo**, ficha de fechamento com dificuldade e objeção, páginas de Vendas, Relatórios e Configurações (data simulada e rotina). Detalhe em [`../11-revisao-final.md`](../../11-revisao-final.md).
- **Identidade visual (18:00 em diante)**, em outra sessão local, em paralelo e com arquivos separados para não colidir: 3 direções, escolhi a Navy Executivo. Detalhe em [`../12-identidade-visual.md`](../../12-identidade-visual.md).
- **Premissa de Prospecting (18:47):** mantive 41% como premissa explícita, mostrada separada do esperado em negociação.
- **Finalização (19:00–20:00):** as duas sessões fecharam o que faltava. O esperado aparece em dois números em todas as páginas (US$ 189,5 mil em negociação e US$ 440,7 mil em prospecção), há 11 testes novos de escopo para Vendas e Relatórios (55 no total), a sidebar ficou azul-marinho e os KPIs funcionam com 5, 6 e 7 cards. Resumos em [`sessoes-locais/`](../sessoes-locais/).
- **Exports e v1 (19:00–20:00):** transcrições do chat do projeto e das 11 threads em [`02-export-chat-projeto.md`](02-export-chat-projeto.md) e [`threads/`](../threads/); resumo da v1 descartada em [`sessoes-locais/v1-resumo.md`](../sessoes-locais/v1-resumo.md).
- O texto final do "O que eu adicionei" fica para eu escrever por último, com o projeto fechado.

## Princípios que guiaram as decisões
1. Começar simples e iterar. O RevOps pediu algo útil, não um modelo de ML perfeito.
2. Explicabilidade ganha: se o vendedor entende por que o deal tem score 85, a ferramenta é 10 vezes mais útil.
3. Validar antes de acreditar. Um sinal que não sobrevive ao backtest ou ao teste de permutação vira contexto, não peso.
4. Pensar no uso real: o vendedor abre o app na segunda-feira e sabe o que fazer primeiro.
5. Escopo enxuto: sem etapa inventada e sem IA generativa no app.
