# Thread: Construir design system e cards

> 28/11/2026, 16:11–16:17 (Brasília). Thread aberta pelo orquestrador na onda 1, sem mensagem direta do Raphael. Respostas do agente resumidas fielmente. Registro: [`process-log/05-design-system-cards.md`](../../05-design-system-cards.md). Prints: `screenshots/05-preview-cards.png` e `05-preview-cards-dark.png`.

**16:11–16:17 · Agente** — Checklist: regras e spec das tags, tokens e paleta A–E, componentes Badge e Tag, card compacto e expandido, página de preview com dados reais, process log e push.

**16:17 · Agente** — Pronto, sem PR:
- Paleta A–E escurecida: texto branco com contraste 4,9 a 7,6 (WCAG AA); 7 tags de prazo; modo escuro.
- Componentes: nota, prazo, ação, valor ($/$$/$$$), ⚑ sem conta, vendedor; escritório só para manager e diretoria.
- Card do deal abre e fecha com um clique; aberto mostra regra da ação, idade, chance, valor esperado e motivos da nota; "Conta não informada" com `#id`.
- `/preview` com 11 cards reais, 2 fechados e 3 abertos.
- Trocou para os tipos oficiais publicados no meio do trabalho pelo agente de dados; lint, build e 6 testes de paridade ok; contagens batem (A 67 · B 112 · C 865 · D 925 · E 120).
