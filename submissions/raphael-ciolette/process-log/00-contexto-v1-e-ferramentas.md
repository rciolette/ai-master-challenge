# 00 — Contexto: a v1 de quinta-feira e onde cada ferramenta entrou

> Rascunho montado pela IA a partir do que o Raphael contou. Os trechos marcados com [RAPHAEL: ...] são dele e ficam para ele escrever.

## 1. Duas formas de usar o Claude, em paralelo

| Onde | Para que usei | Onde está o registro |
|---|---|---|
| Projeto em nuvem no app do Claude (chat do orquestrador + threads de agentes) | Explorei a funcionalidade nova de projetos com threads: o orquestrador dividiu o trabalho e cada thread cuidou de uma área (regras, modelo, tags, dados, design system, MVP, deploy, revisão, conferência) | [`chat-exports/02-export-chat-projeto.md`](chat-exports/02-export-chat-projeto.md) e [`chat-exports/threads/`](chat-exports/threads/) |
| Claude Code no meu computador | Revisão e estrutura: construir e gerenciar o código, rodar o app e os testes e usar o computador nativamente (navegador, GitHub Desktop, arquivos locais) | [`11-revisao-final.md`](11-revisao-final.md), [`12-identidade-visual.md`](12-identidade-visual.md) e [`chat-exports/sessoes-locais/`](chat-exports/sessoes-locais/) |

Por isso a branch tem commits das duas origens: os da nuvem (documentação, dados, score, MVP) e os das sessões locais (revisão ponto a ponto e identidade visual). As duas trabalharam na mesma branch, com `git pull --rebase` antes de cada push e cada uma na sua área de arquivos.

## 2. A v1 (quinta-feira, 26 a 27/11)

Dois dias antes, fiz uma primeira versão bem mais complexa, em sessões locais do Claude Code:

| Sessão | Foco |
|---|---|
| Lead Score: limpeza, cálculo e calibração | Tratamento dos dados, cálculo do score e calibração |
| Lead Scorer backend app | Backend do app |
| Challenge 003 Lead Scorer frontend | Frontend do app |
| Documentação base submissão lead-scorer | Documentação da submissão |

A v1 fechou num commit local (`af52e9b`) com 284 testes, build e lint passando. Ela nunca foi enviada: esse commit não existe no repositório remoto (conferido em 28/11: nem `af52e9b` nem `0d63f36` estão no fork). Os experimentos ficaram anotados para uma "v2" e o histórico das sessões foi arquivado no meu computador, fora do repositório.

[RAPHAEL: resumo do que a v1 tinha, em poucas linhas — o que o score fazia, o que o app mostrava]

## 3. Por que refiz hoje (28/11)

Houve várias interrupções durante a v1 e eu não me senti confortável com o que tinha construído.

[RAPHAEL: seu raciocínio — o que na v1 não te convencia, o que você decidiu fazer diferente e por que retomar do zero em vez de corrigir]

## 4. O que a v2 (esta submissão) mudou em relação à v1

[RAPHAEL: o que você levou da v1 e o que deixou de fora de propósito]

A v2 começou mais simples de propósito: ler as regras e os dados primeiro, testar cada sinal antes de usar (`process-log/02`) e só depois construir o app. O caminho completo de hoje está na [linha do tempo](chat-exports/00-linha-do-tempo-orquestracao.md).
