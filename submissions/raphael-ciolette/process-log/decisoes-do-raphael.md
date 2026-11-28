# O que eu adicionei que a IA sozinha não faria

> Síntese das decisões do Raphael registradas em `docs/` e `process-log/` (2026-11-28). Rascunho para revisão final antes de publicar; reescrever na voz do Raphael.
> Projeto pessoal (não é ROI Ventures).

## 1. Método: entender antes de executar
- Regra do projeto desde o início: **analisar o desafio, o objetivo e os dados antes de abrir ferramenta**, e registrar evidência de cada etapa (prints, prompts, docs). Isso está nas regras do projeto e gerou o process log de 10 etapas.
- Exigiu **seguir à risca** as regras do challenge e da submissão (só a pasta da submissão, uma branch, PR só no final). → `process-log/04`, `05`
- **MVP simples primeiro e iterar**, com regra explicável no lugar de ML ("explicabilidade ganha"). → `process-log/07`

## 2. Decisões que mudaram o modelo
| Decisão do Raphael | O que a IA tinha proposto | Efeito | Fonte |
|---|---|---|---|
| Só deals **abertos** recebem nota; fechados e contas viram referência interna | Pontuar o dataset inteiro | Foco no que o vendedor ainda pode trabalhar | docs/02 v1 |
| Deals "zumbis" (+138 dias) **ficam visíveis** para estratégia, não somem | Faixa "Zumbi" com 0% e fora da lista | Viraram alerta com ação "Reativar" ou "Revisar" | docs/02 v1, v2 |
| **Prospecting é ranqueado** | Sem ordem para quem não tem data | 500 deals do Central entram na fila | docs/02 v1 |
| **O valor tem que pesar forte** | Percentil de chance × valor | Testamos soma 60/40 contra multiplicação; a multiplicação venceu e já dá peso ao valor | process-log/02, iteração 6 |
| Notas **A–E com cor** | Faixas quente/morno/frio/zumbi | Linguagem que o vendedor entende de relance | process-log/02, iteração 6 |
| Separar **chance** de **prioridade de ação** | Um score só | Card mostra "quanto pode fechar" e "o que fazer" | docs/02 v2 |
| Sugeriu testar **valor médio ganho** e **prazo médio** como variantes | Só preço de tabela | Testado: não melhora (correlação 1,00 com preço); virou contexto na tela | process-log/02, iteração 8 |
| Pediu **3 modelos com camadas por etapa**, negociação primeiro, **E só para Prospecting de baixo valor** | Score contínuo | Nasceu a matriz Momento × Valor; Raphael escolheu o **M1** | docs/03, process-log/02 iterações 9–10 |
| Premissa de **41% em Prospecting** fica explícita como premissa | Tratada como dado | Aparece em Limitações e separada nos painéis | docs/02, docs/07 |

## 3. Decisões de produto
- **Sem IA generativa dentro do app.** IA só para construir e documentar; a explicação de cada nota é regra fixa e auditável.
- **Acessos por papel:** vendedor vê **só os próprios deals** (correção do Raphael: a primeira versão dizia "o escritório"), manager vê só o seu time, diretoria vê tudo e só lê.
- **Sem login e sem banco** na demo: seletor "Ver como…" e edições no navegador, para o avaliador abrir e usar sem configurar nada.
- **Sem etapa de "promessa de pagamento"** no kanban: era só uma sugestão, ficou fora para manter as 4 etapas do dataset.
- **Ir além das features óbvias:** pediu para estudar contas e performance de vendedor, manager e escritório. Resultado: win rate entre pessoas é ruído, e o achado útil é o cross-sell GTK (73 de 85 contas nunca compraram). → docs/07
- **Stack:** Next.js + React, local primeiro e Vercel depois; dados versionados no repo (CC0).

## 4. Organização do trabalho com IA
- Dividiu o projeto em **threads com papéis** (orquestrador, Dados & Score, Design system & Cards, UI/UX, Páginas, Revisor), cada uma na sua área do repositório, para trabalhar em paralelo sem misturar assuntos.
- **Uma branch só** e **sem PR durante os testes**, para não espalhar trabalho.
- Fez o **deploy na Vercel** com a própria conta e resolveu a configuração do Root Directory. → process-log/10

## 5. Onde o julgamento do Raphael corrigiu a IA
- Acesso do vendedor: "só o escritório" → **só os próprios deals**.
- Vencidos: a IA os escondia como "zumbis"; Raphael manteve visíveis com ação.
- Pediu variantes de valor e prazo que a IA não tinha testado (e o teste confirmou o modelo).

## Para revisar antes de publicar
- [ ] Reescrever na primeira pessoa e cortar o que não for decisão sua.
- [ ] Escolher 3 a 5 itens mais fortes para o README (hoje o README resume e linka este arquivo).
- [ ] Conferir se faltou alguma decisão tomada fora do process log (por exemplo, em conversa).
