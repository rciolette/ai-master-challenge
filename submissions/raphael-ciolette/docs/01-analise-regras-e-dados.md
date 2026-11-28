# Challenge 003 — Lead Scorer · Análise de regras e dados (etapa 1)

> Projeto pessoal de aprendizado (não é ROI Ventures). Data: 2026-11-28.
> Fonte: repo público `Gestao-Quatro-Ponto-Zero/ai-master-challenge` (hiring challenge do G4).
> Dados: Kaggle "CRM Sales Predictive Analytics" (CC0). Kaggle bloqueado no ambiente; baixado de mirror público no GitHub e validado contra as contagens do brief (85 contas, 7 produtos, 35 vendedores, 8.800 oportunidades). Cópia em `challenge-003/data/`.

## Objetivo
Ferramenta **funcional** que o vendedor abre na segunda de manhã, vê o pipeline e sabe onde focar. Pedido da Head de RevOps: "não um notebook que ninguém usa". Time budget sugerido: 4–6h.

## Entregáveis obrigatórios
1. **Solução que roda**, com dados reais, lógica de scoring (não só ordenar por valor) e **explicação do porquê** de cada score.
2. **Documentação mínima**: setup, lógica do scoring e por quê, limitações / o que precisa para escalar.
3. **Process log** (sem ele = desclassificado): ferramentas, decomposição, onde a IA errou e como corrigi, o que eu adicionei, nº de iterações.

## Submissão
- Fork → branch `submission/seu-nome` → pasta `submissions/seu-nome/` (README do template, `solution/`, `process-log/`, `docs/`).
- PR para `main` com título `[Submission] Nome — Challenge 003`. Um PR por pessoa; atualizações na mesma branch.
- Sem deadline fixo ("vagas limitadas").

## Critérios de avaliação
- Funciona seguindo as instruções?
- Scoring faz sentido, usa as features certas, vai além do óbvio?
- Vendedor não-técnico usa e entende?
- Interface ajuda a decidir (não só mostra dados)?
- Código limpo para manutenção.
- Geral: entendeu o problema antes de executar; IA usada com julgamento; acionável; comunicação clara.
- Bônus citado: filtro por vendedor / manager / região.

## Armadilhas / eliminatórias
- Sem process log → desclassificado.
- PR que altera arquivos fora de `submissions/seu-nome/` → rejeitado.
- Resposta parecida com o baseline (eles já rodaram o brief em Claude/GPT/Gemini) → sem valor.
- Mockup/wireframe/slide → não conta.
- Score sem explicação, ou ordenação só por valor → não atende.
- Excesso: 40h não dá ponto extra; doc de 40 páginas é ponto fraco.

## Dados — o que tem
| Tabela | Linhas | Observação |
|---|---|---|
| sales_pipeline | 8.800 | Won 4.238 · Lost 2.473 · Engaging 1.589 · Prospecting 500 |
| accounts | 85 | setor, ano, receita (US$ mi), funcionários, sede, empresa-mãe |
| products | 7 | preço de tabela de US$55 (MG Special) a US$26.768 (GTK 500) |
| sales_teams | 35 | 6 managers, 3 regiões (Central, East, West) |

Período: engage out/2016–dez/2017, close mar–dez/2017. "Hoje" implícito = 2017-12-31.

## Primeiras observações (as que mudam o design)
1. **Win rate é quase plano em tudo** (~63%): por setor 61–65%, região 63–64%, manager 62–64%, produto 60–65%, porte da conta sem padrão. Dataset sintético com sinal fraco. Um score "por atributos" vai discriminar pouco; tem que ser honesto sobre isso.
2. **Sinal maior está nas combinações**: vendedor × produto varia 47% → 81% (n≥30); por conta 53% → 75%; por vendedor 55% → 70%.
3. **Tempo é a feature mais forte e mais acionável**: deals fechados em ≤14 dias ganham ~55%; 14–30 dias ~73%; mas o **maior ciclo histórico é 138 dias**. Hoje, **1.291 de 1.589 deals em Engaging (81%) já passaram de 138 dias** (mediana 165 dias). Ou seja: a maior parte do pipeline aberto está "mais velho que qualquer deal que já fechou" → risco de zumbi, não oportunidade.
4. **Viés de sobrevivência**: deals abertos não têm close_date/close_value; Prospecting não tem engage_date (tempo no pipeline desconhecido).
5. **68% dos deals abertos não têm conta** (1.425 de 2.089). Fechados sempre têm. Score não pode depender só de dados da conta.
6. **Valor esperado ≈ preço de tabela**: close_value/preço tem mediana 1,00 (0,66–1,34). Dá para estimar valor do deal aberto pelo produto.
7. **Q1/2017 com win rate 82% vs ~61% depois**: provável artefato (só deals curtos fecham até mar/17). Cuidado ao usar janela temporal.

## Problemas de qualidade a tratar
- `GTXPro` no pipeline vs `GTX Pro` no catálogo.
- Setor `technolgy` (typo).
- 5 vendedores sem nenhum deal (Carol Thompson, Carl Lin, Mei-Mei Johns, Natalya Ivanova, Elizabeth Anderson).

## Perguntas em aberto (para decidir antes de construir)
1. Stack: web app simples (Streamlit / HTML+JS estático) ou algo mais próximo do que você já faz no trabalho?
2. Score = probabilidade × valor esperado × urgência? Ou separar em "chance" e "prioridade de ação"?
3. Tratar deals >138 dias como categoria própria ("revisar ou descartar") em vez de só baixar o score?
4. Usar IA generativa dentro da ferramenta (ex.: explicação/próximo passo em linguagem natural) ou só no processo de construção?
5. Deploy: rodar local com instruções ou hospedar (URL) para o avaliador abrir direto?
6. Process log: vamos registrar cada etapa nesta pasta (`challenge-003/`) para virar o `process-log/` da submissão.
