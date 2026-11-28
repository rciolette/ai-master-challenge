# Process log

Como cheguei ao resultado com IA, etapa por etapa.

> Os logs por etapa foram escritos pelos agentes de IA durante o trabalho: quando dizem "eu" ou "erro meu", é a IA falando. O [README](../README.md), a [narrativa](conversas/orquestrador/01-conversa-orquestrador-narrativa.md), as [decisões](decisoes-do-raphael.md) e os trechos de raciocínio do [contexto da v1](00-contexto-v1-e-ferramentas.md) são meus.

## Por onde começar
1. [Narrativa](conversas/orquestrador/01-conversa-orquestrador-narrativa.md): a história inteira em uma leitura.
2. [O que eu adicionei](decisoes-do-raphael.md): as minhas decisões, cada uma ao lado do que a IA tinha proposto.
3. [Contexto da v1 e agentes](00-contexto-v1-e-ferramentas.md): por que refiz, nuvem × local e quem fez o quê.
4. A tabela abaixo, para ver a prova de cada etapa.

## Etapas
| Etapa | O que foi feito | Registro | Prints | Saídas | Conversa |
|---|---|---|---|---|---|
| 00 | v1 descartada, nuvem × local e agentes | [00-contexto](00-contexto-v1-e-ferramentas.md) | — | — | [v1](conversas/sessoes-locais/v1-resumo.md) |
| 01 | Leitura das regras e dos 4 CSVs | [docs/01](../docs/01-analise-regras-e-dados.md) | — | — | [thread 01](conversas/threads/01-analisar-regras-do-challenge.md) |
| 02 | Modelo de scoring e testes de cada sinal | [02](02-modelo-scoring.md) | — | — | [thread 02](conversas/threads/02-definir-modelo-do-lead-scorer.md) |
| 03 | Simulação de 3 modelos (escolhi o M1) | [docs/03](../docs/03-simulacao-3-modelos.md) | — | — | [thread 02](conversas/threads/02-definir-modelo-do-lead-scorer.md) |
| 03b | Tags, kanban, acessos e arquitetura | [03](03-tags-e-arquitetura.md) | [app-spec](../docs/app-spec/prints/) | — | [thread 03](conversas/threads/03-definir-tags-e-arquitetura.md) |
| 04 | Fork e branch única | [04](04-setup-repo.md) | — | — | [thread 04](conversas/threads/04-configurar-branch.md) |
| 05 | Design system e cards | [05](05-design-system-cards.md) | [05-design](screenshots/05-design/) | — | [thread 06](conversas/threads/06-design-system-e-cards.md) |
| 06 | Dados e score em TypeScript (paridade com o Python) | [06](06-dados-e-score-ts.md) | — | — | [thread 05](conversas/threads/05-camada-de-dados-e-score-ts.md) |
| 07 | Perfil de clientes, time e sinais | [07](07-perfil-clientes-time-e-sinais.md) | [07-analise](screenshots/07-analise/) | [07-analise](outputs/07-analise/) | [thread 07](conversas/threads/07-analisar-perfil-de-clientes-e-time.md) |
| 08 | MVP do app | [08](08-mvp-app.md) | [08-mvp](screenshots/08-mvp/) | — | [thread 08](conversas/threads/08-construir-mvp.md) |
| 09 | Revisão do MVP (agente Revisor) | [09](09-revisao-mvp.md) | [09-revisao](screenshots/09-revisao/) | — | [thread 10](conversas/threads/10-revisar-mvp.md) |
| 10 | Deploy na Vercel | [10](10-deploy-vercel.md) | [10-deploy](screenshots/10-deploy/) e [prints 05–11, 17, 18](conversas/orquestrador/prints/) | — | [thread 09](conversas/threads/09-configurar-deploy-vercel.md) |
| 11 | Revisão final ponto a ponto (Claude Code) | [11](11-revisao-final.md) | [11-revisao](screenshots/11-revisao/) | [11-revisao](outputs/11-revisao/) | [sessão de revisão](conversas/sessoes-locais/revisao.md) |
| 12 | Identidade visual e tema (Claude Code) | [12](12-identidade-visual.md) | [12-identidade](screenshots/12-identidade/) | — | [sessão de identidade](conversas/sessoes-locais/identidade-visual.md) |
| 13 | Conferência geral antes da submissão | [13](13-conferencia-geral.md) | — | — | [thread 11](conversas/threads/11-conferir-projeto-antes-da-submissao.md) |
| 13b | Pré-PR: comparação com as PRs aprovadas | [13-pre-pr](13-pre-pr.md) | [13-pre-pr](screenshots/13-pre-pr/) e [print 24](conversas/orquestrador/prints/24_2040_pre-pr-veredito-enviar.png) | — | — |

## Como navegar
- **O número é a etapa.** O mesmo número aparece no registro (`NN-*.md`), em `screenshots/NN-*/` e em `outputs/NN-*/`.
- **`conversas/`** guarda as conversas com a IA:
  - [`orquestrador/`](conversas/orquestrador/): a [linha do tempo](conversas/orquestrador/00-linha-do-tempo-orquestracao.md), a narrativa, o [export do chat do projeto](conversas/orquestrador/02-export-chat-projeto.md) e os [prints das conversas](conversas/orquestrador/prints/) (01 a 24, nome `NN_HHMM_descricao`).
  - [`threads/`](conversas/threads/): uma transcrição por thread de agente no projeto em nuvem.
  - [`sessoes-locais/`](conversas/sessoes-locais/): um resumo por sessão do Claude Code no meu computador.
- Nas transcrições e nos logs, as minhas mensagens são literais e as respostas da IA estão resumidas.
- Até 28/11, 20:40, a pasta `conversas/` se chamava `chat-exports/`. Os logs antigos citam o nome antigo; os links já apontam para o novo.
