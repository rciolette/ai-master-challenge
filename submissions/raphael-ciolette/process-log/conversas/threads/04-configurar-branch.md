# Thread: Configurar branch de submissão no fork

> 28/11/2026, 16:05–16:11 (Brasília). Mensagens do Raphael literais; respostas do agente resumidas fielmente. Registro: [`process-log/04-setup-repo.md`](../../04-setup-repo.md).

**16:05 · Raphael**
> Ja tenho o fork.
> Agora preciso configurar tudo para começarmos nosso trabalho na branch nova.
> https://github.com/rciolette/ai-master-challenge

**16:05–16:08 · Agente** — Checklist: clonar o fork e ler as regras, criar branch e esqueleto Next.js (TS), copiar dados/scoring/docs/process-log, README e CLAUDE.md, push.

**16:08 · Agente** — Branch `submission/raphael-ciolette` no fork, tudo em `submissions/raphael-ciolette/`: esqueleto Next.js 15 + TS (build e lint ok, UI placeholder), CSVs em `data/raw`, `leads.json` em `data/processed` (o `score.py` regenerou idêntico), `scoring/`, `docs/`, `process-log/`, README no template e CLAUDE.md. Correções no caminho: o `.gitignore` da raiz ignora `submissions/` e não pode ser alterado, então os arquivos entram com `git add -f`; o create-next-app instalou o Next 15.5.4, com falha de segurança publicada, atualizado para 15.5.29. Sem PR. Pergunta se o nome pode ser `raphael-ciolette`.

**16:10 · Orquestrador → agente** — Raphael confirmou o nome e pediu para seguir à risca as regras (ver [export do chat](../orquestrador/02-export-chat-projeto.md), 16:10).

**16:11 · Agente** — Nome mantido. Conferido contra a `main`: nada fora de `submissions/raphael-ciolette/`. PR `[Submission] Raphael Ciolette — Challenge 003` só com pedido. Thread resolvida.
