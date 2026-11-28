# Thread: Analisar regras do challenge 003 Lead Scorer

> 28/11/2026, 15:05–15:39 (Brasília). Mensagens do Raphael literais; respostas do agente resumidas fielmente. Entrega: [`docs/01-analise-regras-e-dados.md`](../../../docs/01-analise-regras-e-dados.md). Prints relacionados: 01, 14.

**15:05 · Raphael**
> Agora, leia atentamente toda a descriçao do ai-master-challenge no README, guias de submissao, regras e afins. Já escolhi o challende 003 Lead Scorer porque já venho fazendo isso ha alguns meses na empresa em que atuo e acredito que desenvolvimento de sistemas é minha habilidade mais treinada nos ultimos 2 anos.

**15:06–15:08 · Agente** — Checklist: localizar o repo, ler README, regras, guia e critérios, ler o challenge 003 e inspecionar os dados.

**15:08 · Agente** — Resumo (anexo `01-analise-regras-e-dados.md`):
- Pedem ferramenta que **roda de verdade**, para o vendedor abrir na segunda de manhã; 4–6h sugeridas.
- Entregáveis: software com dados reais e scoring que não seja só ordenar por valor, com o porquê; documentação (setup, lógica, limitações); process log (sem ele, desclassifica).
- Submissão: fork, branch `submission/seu-nome`, PR `[Submission] Nome — Challenge 003`, só `submissions/seu-nome/`.
- Armadilha: os avaliadores já rodaram o brief no Claude, GPT e Gemini; entrega parecida não pontua.
- Dados: win rate ~63% em tudo (sintético, sinal fraco); vendedor × produto parece ir de 47% a 81%; maior ciclo histórico 138 dias, e 81% dos Engaging já passaram disso; 68% dos abertos sem conta; typos (`GTXPro`, `technolgy`).
- Pede decisões: stack, IA generativa dentro da ferramenta, URL hospedada.

**15:39 · Raphael**
> 1. Stack Web React e Next.js.
> 2. Separa em chance e prioridade de acao.
> 3. tratar deals com mais de 138 dias com sinalizaçao e sugestao de followup ou revisar oportunidade.
> 4. Nao precisamos usar IA generativa com explicaçoes e proximos passos, apenas indicativos na construçao e no processo.
> 5. Deploy na verceu será feito depois que fizermos localmente as etapas de analise, definiçao e preparaçao de tudo antes de construir o dashboard como app funcional.

**15:39 · Agente** — Salva as 5 decisões na memória do projeto e repassa à thread do modelo. Aponta dois ajustes pendentes no modelo v1: a nota A–E ainda mistura chance e prioridade; os +138 dias caem em E como "reativação" em vez de alerta com "follow-up ou revisar". Thread resolvida.
