# 09 — Revisão do MVP (agente Revisor)

**Data:** 2026-11-28 · **Pedido:** revisar todas as páginas, perfis do "Ver como…", interações do kanban, coerência com a regra M1, acessibilidade, mobile e o checklist de submissão. Corrigir só bugs claros.

## Como foi testado
- `npm test` (20/20, inclui paridade 2.089/2.089), `npm run lint` e `npm run build` limpos.
- Roteiro automatizado com Playwright no build de produção (`next start`), em três perfis: vendedora (Anna Snelling), managers (Dustin Brinkmann, Cara Losch) e diretoria.
- axe-core (WCAG 2 A/AA) em `/`, `/pipeline`, `/time` e `/como-funciona`: **0 violações**.
- iPhone 13 (390 px): sem rolagem horizontal da página em Início, Pipeline e Como funciona.

## O que passou
| Área | Resultado |
|---|---|
| Acessos | Vendedor vê só os próprios deals (Anna: 112 abertos) e não vê o Painel do time; manager vê só o time (Dustin: 397); diretoria vê 2.089, sem botões de editar e sem cards arrastáveis. Soma dos 6 managers = 2.089. |
| Drag and drop | Prospecção → Em negociação recalcula a nota na hora (Hatfan: C → A). |
| Modal de ganho | Valor sugerido = preço de tabela; coluna Ganho soma o valor. |
| Modal de perda | Não confirma sem motivo. |
| Edição | Trocar produto para MG Special muda valor e nota (vencido alto C → D) e o histórico registra. |
| Reabrir | Só manager; Ganho → Em negociação funciona e recalcula. Troca de vendedor só lista o time do manager. |
| localStorage / reset | Edições sobrevivem ao recarregar; "Resetar demo" apaga tudo e volta ao seed. |
| Regra M1 | Página "Como funciona" lê os números do `scoring-config.json` (106/138 dias, faixas US$ 500 / 3.000, matriz); bate com `m1.ts`. |

## Bugs corrigidos (commit `fix(pipeline)`)
1. **Arrastar Prospecção → Ganho abria o modal de ganho** e só depois dava erro. Agora uma regra única (`allowedTargets`) alimenta o select "Mover para…", o destaque da coluna no arrasto e o modal: movimentos proibidos mostram a mensagem da regra sem abrir o modal, e a coluna proibida não acende como válida. Prints 14 (antes) e 15 (depois).
2. **Trocar de perfil mantinha os filtros do perfil anterior.** Um vendedor de outro time no filtro deixava o board vazio com o select mostrando "Todos". Agora os filtros zeram ao trocar o perfil.
3. **Modal e drawer não fechavam com Esc.** Agora fecham (acessibilidade de teclado).
4. **Toast sumia antes da hora** quando duas ações eram feitas em sequência (o timer antigo apagava a mensagem nova).

## Precisa de decisão do Raphael (não mexi)
- **README**: 9 seções ainda "a preencher" (LinkedIn, Executive Summary, Resultados, Recomendações, **Limitações**, Workflow, Onde a IA errou, O que eu adicionei). O challenge exige Setup, Lógica e **Limitações** — hoje só Setup está completo. Item 4 da Abordagem ainda diz "em construção".
- **Process log**: `chat-exports/` vazio e não há prints das conversas com a IA (só prints do app). O guia aceita narrativa + git history, mas prints/exports de prompts reforçam o "onde a IA errou".
- **CLAUDE.md**: a seção "Em aberto" ainda diz que `types.ts` é placeholder e para não construir UI; está desatualizada.
- Os textos de "Por que esta nota" usam número em formato americano (US$ 5,482) e o resto do app usa pt-BR (US$ 5.482). Vem do `score.py` e entra no teste de paridade, então mudar exige regerar o `leads.json`.
- Dado (não é bug): East e West não têm nenhum deal em Prospecção; os 500 estão em Central (já documentado na etapa 07).

## Prints
`screenshots/09-revisao/` (01 a 15).

## Rodada 2 (a pedido do orquestrador)
- **Formato US$ 5.482** nos motivos da nota: corrigido no `score.py` e no `tags.ts`, `leads.json` regerado; paridade continua 2.089/2.089 (commit `a164045`).
- **README** preenchido como rascunho a partir de `docs/` e `process-log/`: resumo, lógica M1, resultados, recomendações, limitações (premissas marcadas: 41% de Prospecting e "hoje" = 31/12/2017) e process log. Falta o LinkedIn e o Raphael revisar a seção "O que eu adicionei".
- **CLAUDE.md** atualizado (estado atual, acessos, papéis dos agentes).
