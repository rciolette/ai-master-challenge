# 00 — Contexto: a v1 de quinta-feira e onde cada ferramenta entrou

> Montado pela IA a partir do que eu contei e do resumo da v1; os trechos de raciocínio são meus.

## 1. Duas formas de usar o Claude, em paralelo

| Onde | Para que usei | Onde está o registro |
|---|---|---|
| Projeto em nuvem no app do Claude (chat do orquestrador + threads de agentes) | Explorei a funcionalidade nova de projetos com threads: o orquestrador dividiu o trabalho e cada thread cuidou de uma área (regras, modelo, tags, dados, design system, MVP, deploy, revisão, conferência) | [`chat-exports/02-export-chat-projeto.md`](chat-exports/02-export-chat-projeto.md) e [`chat-exports/threads/`](chat-exports/threads/) |
| Claude Code no meu computador | Revisão e estrutura: construir e gerenciar o código, rodar o app e os testes e usar o computador nativamente (navegador, GitHub Desktop, arquivos locais) | [`11-revisao-final.md`](11-revisao-final.md), [`12-identidade-visual.md`](12-identidade-visual.md) e [`chat-exports/sessoes-locais/`](chat-exports/sessoes-locais/) |

Por isso a branch tem commits das duas origens: os da nuvem (documentação, dados, score, MVP) e os das sessões locais (revisão ponto a ponto e identidade visual). As duas trabalharam na mesma branch, com `git pull --rebase` antes de cada push e cada uma na sua área de arquivos.

## 2. A v1 (quinta-feira, 26 a 27/11)

Dois dias antes, fiz uma primeira versão bem mais complexa, em 7 sessões locais do Claude Code (26 a 28/11): um orquestrador e agentes de Dados/Lead Score, Backend, UI/UX, Frontend e Documentação, com um Revisor+QA como subagente. Resumo completo em [`chat-exports/sessoes-locais/v1-resumo.md`](chat-exports/sessoes-locais/v1-resumo.md).

A v1 fechou num commit local (`af52e9b`) com 284 testes, build e lint passando. Ela nunca foi enviada: esse commit não existe no repositório remoto (conferido em 28/11: nem `af52e9b` nem `0d63f36` estão no fork). Os experimentos ficaram anotados para uma "v2" e o histórico das sessões foi arquivado no meu computador, fora do repositório.

O que a v1 tinha:
- **Score de 0 a 100** em 3 camadas: tempo no pipeline (50), produto e valor (30) e encaixe com o cliente ideal (20). Faixas A a D só nos abertos e etiquetas Follow-up, Reativar e Prospectar.
- **App** em Next.js 16 com PGlite (Postgres embutido), API com escopo por perfil no servidor e um modo demo publicado na Vercel.
- **Números:** AUC 0,622 fora da amostra, 284 testes da API e 109 do modo demo passando, 72 iterações e cerca de 33 erros da IA corrigidos.
- **Achados que continuam valendo:** limpeza de `GTXPro` e `technolgy`, nenhum ganho acima de 138 dias, o campo "tem conta" vazando o resultado (AUC 0,754) e o perfil do cliente quase sem efeito no win rate.

## 3. Por que refiz hoje (28/11)

Houve várias interrupções durante a v1 e eu não me senti confortável com o que tinha construído.

Os fatos registrados nos históricos da v1:
- O score perdeu para a IA sozinha com um prompt só, na mesma régua (AUC 0,622 contra 0,672).
- O processo cresceu demais para um desafio de 4 a 6 horas: 72 iterações e o banco trocado 4 vezes.
- A coordenação entre agentes gerou problemas próprios, como dois squashes ao mesmo tempo e um diário sobrescrito.
- Em 28/11 decidi refazer do zero, enviar só uma versão e guardar a v1 como arquivo pessoal. A branch antiga saiu do fork, o projeto da Vercel foi apagado e as memórias da v1 saíram do projeto para não influenciar a nova versão.

Na última tentativa, fiz um planejamento baseado em dados de contas ativas e de deals fechados como ganho ou perdido, sem considerar que alguns campos estariam vazios e que os dados poderiam estar sendo enviesados por uma iniciativa minha errada. Então decidi hoje fazer uma versão simplificada e já definida, baseada nos dados que tínhamos, usando modelos do projeto em thread no Claude desktop para estudarmos juntos o desafio e começássemos a explorar as alternativas e fazer os testes de classificação dos dados. Depois usei o Claude Code para a revisão do projeto por completo e para construir o restante do app de forma precisa. Revisamos e ajustamos UI/UX, fiz algumas observações e tive alguns insights durante o processo que me fizeram enxergar novas possibilidades futuras do projeto, como identificar os motivos de perda com texto livre para um estudo de oportunidades e de performance do time.

## 4. O que a v2 (esta submissão) mudou em relação à v1

Levei da v1 conhecimento, não código: a limpeza dos dados, o vazamento do campo de conta, o corte de 138 dias, a régua de comparação antes do score, as decisões fechadas antes do primeiro prompt, no máximo 3 agentes executores e o git só com o orquestrador.

Tirei algumas confusões que aconteceram quando múltiplos agentes fizeram atualizações ao mesmo tempo na v1 e criei uma forma mais simples e sequencial de execução, para que não ocorressem casos em que múltiplos agentes, simultaneamente, atropelassem a tarefa de outro agente. Assim, distribuindo de 7 para 3 agentes, consegui segmentar melhor as tarefas, já que, no momento inicial de analisar os dados, consegui executar com um projeto único em que pude contar com a autonomia do Claude para distribuir as tarefas de subagentes com threads, gerenciando com o orquestrador no chat geral do projeto. Foi mais eficiente, organizado e rentável em tempo, em entrega e em contextualização para o usuário.

A v2 começou mais simples de propósito: ler as regras e os dados primeiro, testar cada sinal antes de usar (`process-log/02`) e só depois construir o app. O caminho completo de hoje está na [linha do tempo](chat-exports/00-linha-do-tempo-orquestracao.md).
