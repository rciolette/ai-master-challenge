# Thread: Definir tags dos cards e arquitetura de dados

> 28/11/2026, 16:02–16:09 (Brasília). Mensagens do Raphael literais; respostas do agente resumidas fielmente. Respostas do Raphael enviadas no chat do projeto (16:08 e 16:09) estão no [export do chat](../orquestrador/02-export-chat-projeto.md). Entregas: [`docs/app-spec/04` a `07`](../../../docs/app-spec/), [`docs/00-INDICE.md`](../../../docs/00-INDICE.md), [`process-log/03-tags-e-arquitetura.md`](../../03-tags-e-arquitetura.md), `scoring/tags.py`, prévia `docs/app-spec/prints/preview-cards.png`.

**16:02 · Raphael**
> Agora que definimos o modelos de classificaçao do lead score, quero que voce me ajude a definir também as tags que posso utilizar nos cards para que o dashboard seja visual e de fácil entendimento. Nome dos deals como nome da empresa, Identificador de Score, letra e cor e tag de identificaçao para sinalizaçao de tempo/prazo e tags de sugestao do que fazer, se é follow-up, reativar lead.
>
> Lembre-se que teremos uma pagina de pipeline em modo kanban com as 4 etapas e cads podendo ser expandidos e editados, movidos e identificados com cores. O pipeline deve ter filtros para todas as colunas importantes, mas cada vendedor tem acesso somente aos deals do escritorio em que trabalha, cada manager tem acesso a todos os deals e resultados de cada vendedor e existe um acesso de Diretoria que permite visualizar a performance de todos os escritorios e de cada vendedor.
>
> Depois de classificar todas as oportunidades, deals e o que precisamos mostrar e identificar em cada uma delas, Voce estará pronto para me ajudar a preparar a estrutura desses dados para a arquitetura do app.
>
> Guarde toda a documentaçao do que foi feito até aqui, analise, testes e afins. estamos prontos para começar o projeto do dashboard com os multiagentes? O que falta para começarmos? Vamos ter um orquestrador e quais outros agentes voce sugere e qual estrutura podemos trabalhar com eles?

**16:02–16:06 · Agente** — Checklist: ler o M1 e o `leads.json`, tags testadas nos dados, kanban e filtros, acessos, arquitetura, índice, multiagentes.

**16:06 · Agente** — Spec pronta, testada nos 2.089 abertos, com índice e prévia de 11 cards reais:
- **Nome:** empresa ou "Conta não informada" + `#id` (68% sem conta; o título se repetiria 1.267 vezes).
- **Nota A–E:** círculo e borda na mesma cor; **B e C reprovaram no contraste e foram escurecidas**.
- **Prazo:** Em dia, Atenção, Janela · faltam Nd, Vencido · +Nd, Prospecção.
- **Ação:** Fechar, Follow-up, Manter cadência, Decidir nesta semana, Reativar, Revisar ou encerrar, Engajar, Engajar em lote. Proposta: vencidos de valor alto (563) "Reativar", os demais (728) "Revisar ou encerrar".
- Achados: os 500 Prospecting estão todos no Central; Won/Lost (6.711) abrem filtrados em 90 dias; "hoje" = 31/12/2017; mover card recalcula a nota, então o M1 vai para TypeScript com teste de paridade.
- Multiagentes: orquestrador + 5 agentes (Dados & Score, Design system & Cards, Pipeline, Acessos & Painéis, QA & Docs) em 3 ondas.
- Falta: conectar o fork e confirmar escopo do manager, do vendedor e a demo sem banco.

**16:06 · Orquestrador → agente** — Fork anexado; branch sendo criada em outra thread.

**16:08 · Orquestrador → agente** — Repassa a resposta do Raphael (manager vê o time; vendedor vê o escritório; sem login; sugestão da API do Kaggle) e pede para corrigir a premissa de que deals não têm vendedor.

**16:09 · Agente** — Correção: `sales_agent` está preenchido em 8.800 de 8.800 deals e bate com `sales_teams`; escritório e manager vêm do vendedor. Spec: vendedor vê o escritório e edita os próprios; manager vê o time (214 a 511 abertos); diretoria lê tudo; seletor "Ver como…" documentado como simulação. CSVs no repo (abre sem login, sem chave, sem internet); a API do Kaggle exige token pessoal e fica como script opcional. Recomenda conferir a licença CC0 na página do dataset.

**16:09 · Orquestrador → agente** — Correção do Raphael: vendedor vê **só os próprios deals**.

**16:09 · Agente** — Uma regra de acesso com filtro por perfil: vendedor (31 a 194 abertos, média 77), manager (time), diretoria (tudo, leitura). Para o vendedor, filtros de escritório/manager/vendedor escondidos; 5 vendedores sem deal veem "Sem deals atribuídos". Registrado no process log e em `05-kanban-e-acessos.md`.
