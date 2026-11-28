# Submissão — Raphael Ciolette — Challenge 003 (Lead Scorer)

> Segue o [template de submissão](../../templates/submission-template.md).

## Sobre mim

- **Nome:** Raphael Ciolette
- **LinkedIn:** [raphael-ciolette](https://www.linkedin.com/in/raphael-ciolette-3507a8260/)
- **Challenge escolhido:** 003 — Lead Scorer (Vendas / RevOps)

---

## Executive Summary

Construí um app web (Next.js) que o vendedor abre e vê o pipeline em ordem de atendimento, com nota A–E e o **porquê** de cada nota. O achado que guiou tudo: vendedor, produto, conta, setor e região **não preveem** o fechamento (AUC 0,48–0,52 em validação cruzada e em split temporal); o único sinal real é a **idade do deal**, e nenhum deal foi ganho depois de 138 dias. Por isso a nota cruza **momento** (idade) × **valor** (preço do produto), numa regra fixa e explicável, sem IA generativa dentro do app. No backtest, o top 20% ordenado pelo modelo capturou ~62% da receita dos 90 dias seguintes, contra ~48% ordenando só por valor. Principal recomendação: limpar os 1.291 deals vencidos (+138 dias) e completar a conta nos 68% de deals sem conta, antes de qualquer modelo mais sofisticado.

---

## Estrutura da pasta

```
submissions/raphael-ciolette/
├── README.md            ← este arquivo
├── CLAUDE.md            ← regras para os agentes de IA que trabalham nesta pasta
├── data/
│   ├── raw/             ← CSVs originais do dataset (não editar)
│   └── processed/       ← leads.json + leads_accounts.json (gerados pelo scoring)
├── scoring/             ← Python: score.py (gera os JSON) + backtests que validam o modelo
├── solution/            ← App Next.js (TypeScript) que o vendedor usa
├── docs/                ← análises por etapa + specs do app
└── process-log/         ← evidências de uso de IA (narrativas, prints, exports)
```

---

## Setup

**App no ar (sem instalar nada):** https://ai-master-challenge-ten.vercel.app

Pré-requisitos para rodar local: Node.js 20+; Python 3.10+ com `pandas` e `numpy` só se for regerar o scoring.

```bash
# 1. Gerar os dados de scoring (opcional: os JSON já estão versionados)
cd scoring
python3 score.py            # lê ../data/raw, grava ../data/processed/leads.json

# 2. Rodar o app
cd ../solution
npm ci                      # instala exatamente as versões do package-lock.json
npm run dev                 # copia os JSON para src/data e abre http://localhost:3000

# 3. Conferir (opcional)
npm run lint
npm test                    # vitest: inclui a paridade TS × Python (2.089/2.089)
npm run build               # build de produção, igual ao da Vercel
```

Deploy próprio na Vercel: Root Directory `submissions/raphael-ciolette/solution` e Production Branch `submission/raphael-ciolette` (passo a passo em [process-log/10](process-log/10-deploy-vercel.md)).

---

## Solução

### Abordagem
1. Leitura das regras e dos dados → [docs/01-analise-regras-e-dados.md](docs/01-analise-regras-e-dados.md)
2. Modelo de scoring e backtests → [docs/02-modelo-scoring.md](docs/02-modelo-scoring.md)
3. Simulação de 3 modelos de classificação e escolha da matriz M1 → [docs/03-simulacao-3-modelos.md](docs/03-simulacao-3-modelos.md)
4. Camada de dados e score em TypeScript, com teste de paridade contra o Python (2.089/2.089) → [process-log/06](process-log/06-dados-e-score-ts.md)
5. Perfil de contas, time e sinais novos (nenhum entrou no score) → [docs/07-perfil-clientes-e-time.md](docs/07-perfil-clientes-e-time.md)
6. App: Início, Pipeline kanban, Painel do time e Como funciona, com acessos vendedor / manager / diretoria → [process-log/08](process-log/08-mvp-app.md)
7. Revisão (QA) com Playwright e axe → [process-log/09](process-log/09-revisao-mvp.md)
8. Revisão final ponto a ponto comigo no app publicado: acesso, Pipeline, palavras de ação, ficha de fechamento, Vendas, Relatórios e Configurações → [process-log/11](process-log/11-revisao-final.md)
9. Identidade visual (Navy Executivo, IBM Plex Sans, temas claro/escuro/sistema), numa sessão paralela → [process-log/12](process-log/12-identidade-visual.md)

### Lógica de scoring
A regra M1 (matriz **Momento × Valor**) roda igual no Python (`scoring/score.py`) e no app (`solution/src/lib/scoring`), e é explicada na própria página "Como o score funciona".

| Momento \ Valor | Alto (≥ US$ 3.000) | Médio (US$ 500–2.999) | Baixo (< US$ 500) |
|---|---|---|---|
| No ciclo (até 105 dias) | A | B | C |
| Janela fechando (106–138 dias) | B | C | D |
| Prospecção (sem data de engajamento) | C | D | E |
| Fora do ciclo (+138 dias) | C (ação "Reativar") | D | D |

- **Momento** vem da idade em Engaging. Chance de ganhar em 90 dias medida em snapshots mensais do pipeline: 37–46% até 105 dias, 19% em 106–120, 6% em 121–138, **0%** depois de 138.
- **Valor** = preço de tabela do produto (close_value/preço tem mediana 1,00).
- **Ordem de atendimento** (`priority_rank` 1..2.089): nota → momento → valor → receita esperada (chance × preço).
- **Explicação no card:** idade e chance, valor, contexto do vendedor no produto (mostrado, sem peso) e alerta de conta faltando. São textos de regra fixa, não IA.
- Atributos (vendedor, produto, conta, setor) **não** entram no score, porque não preveem nada; aparecem como contexto.

**Palavra de ação no card.** Cada deal aberto mostra o que fazer agora, não um prazo:

| Ação | Quando aparece | Iniciativa esperada |
|---|---|---|
| Fechar | no ciclo · valor alto | pedir o fechamento: proposta final e próximo passo com data |
| Decidir agora | 106 a 138 dias em negociação | última janela: fechar nesta semana ou encerrar |
| Avançar | no ciclo · valor médio | retomar o contato e levar a proposta à decisão |
| Reativar | +138 dias · valor alto | nova abordagem com o decisor |
| Engajar | prospecção · valor alto ou médio | agendar a conversa inicial |
| Nutrir | no ciclo · valor baixo | contato periódico, sem esforço extra |
| Engajar em lote | prospecção · valor baixo | sequência de e-mails ou campanha |
| Encerrar | +138 dias · valor médio ou baixo | confirmar com o cliente e tirar do pipeline |

### Resultados / Findings
- **App funcionando** (`solution/`, no ar em https://ai-master-challenge-ten.vercel.app):
  - **Acesso:** tela de entrada sem senha, com abas Diretoria / Managers / Vendedores, filtro de escritório e vendedores agrupados por manager. Vendedor vê só os próprios deals, manager só o time, diretoria tudo em leitura. Tema claro, escuro ou do sistema.
  - **Início:** para o vendedor, KPIs, alertas e a fila de trabalho por nota, na ordem de atendimento. Para diretoria e manager, visão executiva: oportunidades, faturamento, ticket, win rate com o ciclo, esperado em negociação e, à parte, esperado em prospecção (premissa 41%); performance das regionais (diretoria) ou de cada vendedor (manager); carteira por lead score; produtos mais vendidos; faturamento por mês; e a fila resumida.
  - **Pipeline:** KPIs, filtros (nota, ação, produto, período, busca), kanban com arrastar e colunas minimizáveis. O card simples abre a ficha do deal (dados do deal, do cliente e do responsável, motivos da nota, observações, edição, histórico). Ganho registra produto comprado, valor, data, dificuldade e observação; perda registra a objeção.
  - **Vendas:** deals ganhos com KPIs de valor, vendas por produto, receita por mês, principais clientes, tabela com cliente, vendedor e deal, e exportação CSV.
  - **Relatórios:** KPIs, indicadores em frases, gráficos (receita, esperado × realizado, funil, win rate por produto, carteira por nota e por ação, objeções, dificuldade) e exportação CSV.
  - **Configurações:** data simulada com calendário a partir de 31/12/2017, rotina diária que recalcula as ações e aplica regras de encerramento configuráveis (desligadas por padrão, com log e histórico), e alertas personalizados por perfil.
  - **Painel do time** (manager e diretoria) e **Como o score funciona**. Cada página tem o botão "Como usar".
  - Prints em `process-log/screenshots/08-mvp/`, `09-revisao/`, `11-revisao/` e `12-identidade/`.
- **Backtest** (top 20% do pipeline em cada snapshot, prevendo ganhos em 90 dias): o modelo captura 61–64% da receita, contra 47–49% ordenando só por valor e 48–61% numa soma ponderada 60/40. Win rate do top 20%: 35–50% contra 23–32%.
- **Pipeline em 31/12/2017:** 2.089 abertos; A 67 · B 112 · C 865 · D 925 · E 120. 1.291 deals estão vencidos (+138 dias).
- **Um deal de exemplo por nota** (o primeiro da fila em cada uma, de `data/processed/leads.json`):

  | Nota | Deal (posição na fila) | Momento × valor | Por que essa nota | Ação |
  |---|---|---|---|---|
  | A | 1LY8CAXD (nº 1) · GTK 500 · Betasoloin | 95 dias, no ciclo · US$ 26.768 (alto) | Ainda no ciclo (37% de chance em 90 dias) e o produto mais caro | Fechar |
  | B | XSEG5T4H (nº 68) · GTX Plus Basic · Zoomit | 58 dias, no ciclo · US$ 1.096 (médio) | Mesma chance de um deal vivo (46%), valor menor que o da A | Avançar |
  | C | 854QZNWK (nº 180) · MG Special · sem conta | 60 dias, no ciclo · US$ 55 (baixo) | Vivo (46%), mas de valor baixo; o card pede completar a conta | Nutrir |
  | D | JKAYQ4HQ (nº 1.045) · MG Special · sem conta | 119 dias, janela fechando · US$ 55 (baixo) | Chance cai para 19% e o valor é baixo | Decidir agora |
  | E | 5C59O9GU (nº 1.970) · MG Special · Conecom | Prospecção, sem engajamento · US$ 55 (baixo) | Sem histórico (premissa de 41%) e valor baixo | Engajar em lote |

  O contexto do vendedor aparece no card sem pesar na nota (ex.: no deal E, Anna Snelling ganhou 71% dos 144 deals de MG Special).
- **Win rate de vendedor, manager, escritório e setor é ruído** (teste de permutação). A única diferença real entre pessoas é o ciclo de venda (18 a 78 dias).
- **Contas:** as 85 já compraram e têm deal aberto; 73 nunca compraram a série GTK (o produto mais caro), o maior espaço de cross-sell.
- **Qualidade:** 55 testes automatizados (paridade TS × Python 2.089/2.089, acessos, persistência, etapas e filtros, ficha de fechamento, data simulada e rotina, métricas executivas, escopo de Vendas e Relatórios por perfil), lint e build limpos. Na revisão do MVP, 0 violações WCAG A/AA no axe.

### Recomendações
1. **Toda segunda, trabalhar a nota A e depois a B**, na ordem do app. São 179 deals (A 67 + B 112), os vivos de maior valor.
2. **Fazer um mutirão nos deals com +138 dias:** "Reativar" os de valor alto e "Encerrar" o resto. Hoje eles inflam o pipeline sem chance de fechar.
3. **Completar a conta** nos 68% de deals sem conta: sem ela não há histórico nem cross-sell no card.
4. **Separar Prospecting no forecast:** 70% da receita esperada está em Prospecting do escritório Central e depende de uma premissa (veja Limitações).
5. **Campanha de cross-sell GTK** para as 73 contas que nunca compraram a série.
6. **Registrar atividades no CRM** (ligações, e-mails, reuniões): é o sinal que falta para um modelo melhor que a idade.
7. **Registrar a objeção e a dificuldade em todo fechamento:** o dataset não tem esses campos; com eles, os relatórios passam a mostrar por que o time perde e onde ganha com esforço.

### Limitações
- **Premissa: Prospecting recebe 41% de chance**, a mesma de um deal novo em Engaging, porque nenhum deal fechado tem histórico de prospecção. Pode estar otimista, e pesa muito: 70% da receita esperada está em Prospecting do Central.
- **Premissa: "hoje" é 31/12/2017** (fim do dataset), e o horizonte da chance é de 90 dias.
- **O dataset do desafio é fictício e não tem atividades** (usei os CSVs originais, sem gerar dados): não há ligações, e-mails nem contatos, que seriam os sinais reais num CRM. Com isso, dentro do ciclo (até 105 dias) a chance é quase plana, e a ordem entre deals vivos vem do valor.
- **Corte de 138 dias** vem do histórico deste dataset; num CRM real precisa ser recalibrado.
- **Sem banco e sem login:** edições, movimentações, alertas, regras e data simulada ficam só no navegador de quem usou (localStorage). A tela de acesso simula perfis para a demo e não é segurança.
- **Rotina diária simulada:** roda quando alguém avança o dia em Configurações, não sozinha. A data simulada só anda para frente a partir de 31/12/2017 e não traz deals novos. Uma rotina de verdade precisa de banco e de um agendador.
- **Objeção e dificuldade** começam vazias: o dataset não tem esses campos. Os relatórios mostram só o que for registrado no app.
- **Sinais testados e descartados** (recência, histórico de compras, sobrecarga do vendedor, sazonalidade) não melhoraram a ordem fora do tempo; aparecem só como contexto.
- **Para escalar:** banco e API (ex.: Postgres), login com papéis reais, integração com o CRM para dados ao vivo e atividades, rotina diária num agendador do servidor, recalibrar a curva de idade com os dados da empresa e registrar os motivos de perda em texto livre, para um estudo de oportunidades e de performance do time.

---

## Process Log — Como usei IA

> Obrigatório. Narrativa detalhada em [process-log/](process-log/).

### Ferramentas usadas

| Ferramenta | Para que usei |
|---|---|
| Claude (projeto com orquestrador + threads de agentes) | Leitura do desafio, análise dos dados, backtests, modelo M1, specs, camada de dados em TS, MVP, revisão e documentação, com cada agente numa área do repo |
| Claude Code (sessões locais, app desktop) | Revisão final ponto a ponto no app publicado e identidade visual, em duas sessões paralelas, com terminal, git e npm no meu computador. Também foi onde fiz a v1 descartada |
| Claude in Chrome e navegador embutido do Claude Code | Testes no app local e no publicado, troca de perfil, console e prints em 390 px |
| Skill UI/UX Pro Max (no Claude Code) | Tela de acesso, padrões de acessibilidade e as 3 direções de identidade visual |
| Python (pandas, numpy) | `score.py`, testes de permutação, validação cruzada e backtests em snapshots mensais |
| Next.js 15 + React + TypeScript | O app |
| Vitest, ESLint | Testes (paridade TS × Python 2.089/2.089) e lint antes de cada commit |
| Playwright + axe, Chrome headless (CDP) | Navegação automatizada, prints nos dois temas e no celular, auditoria de acessibilidade e conferência de contraste WCAG |
| GitHub + GitHub Desktop | Fork, branch única da submissão, limpeza de branches |
| Vercel | Deploy automático a cada push na branch da submissão |

### Nuvem e local, e a v1 que refiz
Usei o Claude de duas formas. Parte do trabalho foi feita num projeto em nuvem do app do Claude, com um chat orquestrador e threads de agentes, explorando essa funcionalidade nova. O Claude Code no meu computador ficou para a revisão e a estrutura: construir e gerenciar o código e usar o computador nativamente. Por isso a branch tem commits da nuvem e das sessões locais.

Na quinta-feira (26/11) fiz uma v1 bem mais complexa em 7 sessões locais do Claude Code (orquestrador e agentes de dados, backend, UI/UX, frontend e documentação), com score de 0 a 100, banco embutido e 284 testes passando. Ela nunca foi enviada: o score perdeu para a IA sozinha na mesma régua (AUC 0,622 contra 0,672) e o processo cresceu demais. Houve várias interrupções e eu não me senti confortável com o que tinha construído, então refiz hoje. Na última tentativa, fiz um planejamento baseado em dados de contas ativas e de deals fechados como ganho ou perdido, sem considerar que alguns campos estariam vazios e que os dados poderiam estar sendo enviesados por uma iniciativa minha errada. Então decidi hoje fazer uma versão simplificada e já definida, baseada nos dados que tínhamos, usando modelos do projeto em thread no Claude desktop para estudarmos juntos o desafio e começássemos a explorar as alternativas e fazer os testes de classificação dos dados. Depois usei o Claude Code para a revisão do projeto por completo e para construir o restante do app de forma precisa. Revisamos e ajustamos UI/UX, fiz algumas observações e tive alguns insights durante o processo que me fizeram enxergar novas possibilidades futuras do projeto, como identificar os motivos de perda com texto livre para um estudo de oportunidades e de performance do time.

Detalhes em [`process-log/00-contexto-v1-e-ferramentas.md`](process-log/00-contexto-v1-e-ferramentas.md) e no [resumo da v1](process-log/conversas/sessoes-locais/v1-resumo.md).

Cada agente, a função dele e a sessão em que trabalhou estão em [`process-log/00-contexto-v1-e-ferramentas.md`](process-log/00-contexto-v1-e-ferramentas.md), seção 5.

### Workflow
1. Li as regras do challenge e os 4 CSVs antes de abrir qualquer ferramenta (`docs/01`).
2. Pedi à IA hipóteses de score e backtests; derrubei a hipótese de vendedor × produto com teste de permutação (`process-log/02`).
3. Simulei 3 modelos de classificação e escolhi a matriz M1 (`docs/03`).
4. Separei o trabalho em threads com papéis (orquestrador, Dados & Score, Design system & Cards, UI, Revisor), cada uma na sua área do repo.
5. Portei o score para TypeScript com teste de paridade contra o Python; construí o app; revisei com Playwright e axe (`process-log/04` a `09`).
6. Fiz a revisão final no app publicado, ponto a ponto, com uma sessão do Claude Code (`process-log/11`), e a identidade visual em outra sessão em paralelo, com os arquivos de cada uma separados (`process-log/12`). Cada ponto virou um commit com prints.

### Onde a IA errou e como corrigi
- Tratou o spread de 47–81% de win rate em vendedor × produto como sinal; o teste de permutação mostrou que era ruído.
- Mediu a idade com a duração dos deals fechados, que é vazamento; corrigido para snapshots mensais do pipeline.
- "Sobrecarga do vendedor" e "fim de trimestre" pareciam sinais; eram efeito do período e sazonalidade.
- No porte para TypeScript, 5 deals divergiram por arredondamento (o Python arredonda half-even); corrigido.
- No app, arrastar de Prospecção para Ganho abria o modal antes de bloquear; achado e corrigido na revisão.
- Na revisão final: filtrar por nota esvaziava as colunas Ganho e Perdido, e o modal de ganho/perda abria atrás da ficha; corrigidos com testes. Num commit, o `git add -f` levou junto arquivos gerados; desfeito em seguida sem reescrever o histórico.

### O que eu adicionei que a IA sozinha não faria
_Tabela completa, com o que a IA propôs e a prova de cada decisão, em [process-log/decisoes-do-raphael.md](process-log/decisoes-do-raphael.md)._
1. **Desconfiei do sinal fácil.** A IA quis usar os 47–81% de win rate entre vendedor e produto. Pedi teste: era ruído. Daí em diante, só entrava no score o que passasse no backtest; o resto virou contexto.
2. **Um verbo, não um prazo.** Troquei as tags "Vencido +24d" por uma palavra de ação em cada card: Fechar, Decidir agora, Avançar, Reativar, Engajar, Nutrir, Encerrar.
3. **Deal morto não some.** A IA escondia os deals com +138 dias. Mantive visíveis com ação: são 1.291 deals que precisam de uma decisão, não de um filtro.
4. **Cada perfil vê o que precisa.** Vendedor só os próprios deals, manager o time, diretoria tudo em leitura (a primeira versão mostrava o escritório inteiro ao vendedor).
5. **Pensei no médio e longo prazo.** O dataset não diz por que se ganha ou perde. Ao fechar, o vendedor registra a dificuldade ou a objeção: com o tempo, isso melhora a revisão do pipeline, as métricas e a própria calibração do score. E deixei os 41% de Prospecting como premissa explícita e separada, porque não há histórico para medir.

---

## Evidências

- [x] Screenshots do app por etapa (`process-log/screenshots/`)
- [x] Screenshots das conversas com IA (`process-log/conversas/orquestrador/prints/`)
- [x] Chat exports e linha do tempo da orquestração (`process-log/conversas/`)
- [x] Git history
- [x] Narrativa escrita por etapa (`process-log/`, `docs/`)

---

_Submissão enviada em: 28/11/2026_
