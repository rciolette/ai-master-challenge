# Etapa 06 — Camada de dados e score em TypeScript (2026-11-28)

> Projeto pessoal (não é ROI Ventures). Agente "Dados & Score", onda 1, em paralelo com o agente de design system.

## Pedido
Tipos TS do schema, loader do seed, porte da regra M1 para TS com teste de paridade contra o `score.py`, filtro de acesso por perfil, persistência das edições no localStorage, "hoje" fixo em 31/12/2017. Sem UI.

## O que a IA fez
1. **Seed do app** (`scoring/build_seed.py`): os 8.800 deals crus na ordem do CSV (a ordem é o desempate do ranking), time, produtos e contas, com as mesmas correções do `score.py` (`GTXPro` → `GTX Pro`, `technolgy` → `technology`).
2. **`scoring-config.json`** gerado pelo próprio `score.py`: curva de chance em precisão total, limites do score, matriz M1, ordem dos momentos, paleta AA. O TS lê os parâmetros daqui, não tem número mágico duplicado. `leads.json` continuou idêntico (git diff vazio).
3. **Porte da M1** (`solution/src/lib/scoring/`): `m1.ts` (idade, chance, momento, faixa, nota, score, ordem), `tags.ts` (nome do card, prazo, ação, reasons), `view.ts` (Deal → DealView, rank global).
4. **Acessos** (`lib/auth/`): personas para o seletor "Ver como…" (1 diretoria, 6 managers, 35 vendedores) e regra única: vendedor → `agent`, manager → `manager`, diretoria → tudo em leitura.
5. **Persistência** (`lib/data/`): interface `DealRepository` + `LocalRepository` (seed imutável + log de eventos no localStorage; recarregou = seed + eventos). Regras de movimentação do spec 05 em `rules.ts`.

## Testes (vitest, `npm test` em `solution/`): 20/20 passando
- **Paridade:** nota, momento, faixa, rank, score, chance, receita esperada e textos dos reasons iguais ao `leads.json` nos **2.089 de 2.089** deals.
- Tags: contagens de prazo e ação batem com o spec 04; `engajar_lote ⇔ E`; 1.425 sem conta.
- Acessos: abertos por manager batem com o spec 05 (219/334/397/511/214/414).
- Repositório: mover recalcula nota e rank, Won exige valor, Lost exige motivo, reabrir só manager, diretoria não edita, edição sobrevive a recarregar, reset limpa.

## Onde a IA errou e corrigiu
- **Arredondamento:** 5 deals divergiram no texto "ganhou 63%" vs "62%". 10/16 = 62,5%: o Python arredonda para o par (half-even), o JS para cima. Corrigido com `roundHalfEven` (também usado no score 0–100, que no Python vem do `numpy.round`).
- **Premissa errada no teste de acessos:** assumi que só 5 vendedores teriam pipeline aberto vazio. São 5 sem nenhum deal + 3 que só têm deals fechados (8 com o kanban aberto vazio). Teste ajustado; achado repassado para a UI.

## Decisões técnicas (não reabrem decisões de produto)
- Won: chance 1 e receita = `closeValue`; Lost: 0. Fechados não têm nota nem rank.
- Motivos de perda: Preço, Concorrente, Sem orçamento, Sem resposta, Timing, Outro.
- Prospecting → Won bloqueado (engajar antes). Reabrir volta para Engaging.
- Sem conta: título "Conta não informada" (spec 04), o `#id` fica no subtítulo.
