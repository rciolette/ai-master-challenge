# Thread: Construir camada de dados e score em TS

> 28/11/2026, 16:11–16:18 (Brasília). Thread aberta pelo orquestrador na onda 1, sem mensagem direta do Raphael (o pedido está no [export do chat](../orquestrador/02-export-chat-projeto.md), 16:10). Respostas do agente resumidas fielmente. Registro: [`process-log/06-dados-e-score-ts.md`](../../06-dados-e-score-ts.md).

**16:11–16:18 · Agente** — Checklist: regras e spec, tipos TS + loader, porte do M1 com teste de paridade (2.089/2.089 às 16:14), filtro de acesso, persistência no localStorage ("hoje" = 31/12/2017), process log e push.

**16:18 · Agente** — Pronto, 4 commits, sem PR:
- `solution/src/lib/types.ts` vira o contrato oficial; `build_seed.py` gera os 8.800 deals e os dados de referência; `score.py` passa a gerar `scoring-config.json` (o `leads.json` não mudou).
- M1 em TypeScript: nota, rank, score, tags e motivos iguais ao Python nos **2.089 de 2.089**.
- Mover um card recalcula nota e rank; Won pede valor, Lost pede motivo, só o manager reabre.
- Acessos: vendedor só os próprios, manager o time, diretoria tudo em leitura.
- Edições no localStorage; "Resetar demo" apaga tudo.
- 20 testes, lint e build ok.
- **Erros corrigidos:** cinco textos davam 63% no TS e 62% no Python (o Python arredonda half-even); não são 5 e sim 8 vendedores com pipeline aberto vazio (3 só têm fechados).
- Decisões técnicas próprias: Prospecting não vai direto para Won; reabrir volta para Engaging; motivos de perda fixos (Preço, Concorrente, Sem orçamento, Sem resposta, Timing, Outro); "Conta não informada" segue o spec 04.
