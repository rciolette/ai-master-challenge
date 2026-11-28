# 05 — Design system e cards (onda 1 da construção)

> Projeto pessoal (não ROI Ventures). Agente "Design system & Cards", em paralelo com o agente de dados (`solution/src/lib`).

## O que foi pedido
Prompt do orquestrador (resumo): *"Em `solution/`, criar tokens de cor, componentes de badge e tag, e o card do deal nos estados compacto e expandido, com uma página de preview usando dados reais do leads.json. Ainda não fazer kanban nem perfis de acesso. Ficar em `src/components` e `app/preview`. Usar os tipos da lib de dados quando existirem; senão, tipo provisório local."*
Raphael: *"siga as regras à risca do challenge e das submissions"*.

Spec seguida: `docs/app-spec/04-tags-dos-cards.md` (paleta, tags, nome do deal) e `06-arquitetura-de-dados.md` (contrato `DealView`).

## O que a IA fez
| Arquivo | Conteúdo |
|---|---|
| `solution/src/components/design/tokens.css` | Variáveis CSS: notas A–E, 7 tags de prazo, superfícies/texto, modo escuro |
| `solution/src/components/design/meta.ts` | Rótulos, ícones, regras das ações, faixas de valor e função de contraste WCAG (mesma fórmula do `tags.py`) |
| `solution/src/components/design/types.ts` | `CardDeal` = `Pick<DealView>` dos tipos oficiais de `src/lib/types.ts` |
| `solution/src/components/tags/` | `GradeBadge`, `TimeTag`, `ActionTag`, `ValueTag`, `HygieneTag`, `AgentChip` |
| `solution/src/components/card/DealCard.tsx` | Card compacto ↔ expandido (botão com `aria-expanded`, controlado ou não) |
| `solution/src/app/preview/` | Página `/preview`: seed → `buildViews` (regra M1 em TS) → paleta com contraste, tags com contagens, 11 cards reais (1 por combinação prazo × ação), 2 fechados e 3 expandidos |

Prints: [`screenshots/05-preview-cards.png`](screenshots/05-preview-cards.png) (claro) e [`05-preview-cards-dark.png`](screenshots/05-preview-cards-dark.png) (escuro).

## Decisões
- **Sem biblioteca de UI** (CSS Modules + variáveis CSS): menos dependências, nada para o avaliador instalar além do Next.
- **Nome do deal:** sem conta → título "Conta não informada" em itálico + `#id · prioridade Nº` sempre visível + tag ⚑ sem conta (o mesmo título se repete 1.267 vezes no mesmo vendedor).
- **Escritório** só aparece com `showOffice` (manager/diretoria); vendedor não vê.
- **Card expandido** mostra a regra da ação, idade, chance, valor esperado, manager, setor e os `reasons` do score: o vendedor entende *por que* a nota, sem IA no app.
- As cores do `leads.json` (`color`) são da paleta antiga; os componentes ignoram esse campo e usam os tokens novos.

## Onde a IA errou / o que foi corrigido
- Primeira versão do card usava `<div>` dentro do `<button>` do cabeçalho (HTML inválido). Trocado por `<span>` com `display` explícito.
- `tags.py` gerava textos como "janela em 11.0d" (float do pandas). O adaptador TS arredonda a idade.

## Testes executados
- `npm run lint` e `npm run build`: OK (rota `/preview` estática).
- Playwright: 16 cards renderizados (11 + 2 fechados + 3), clique abre/fecha (`aria-expanded`), sem rolagem horizontal em 390px, modo claro e escuro.
- Contagens da página batem com a spec: A 67 · B 112 · C 865 · D 925 · E 120; vencido 1.291; sem conta 1.425; 11 combinações prazo × ação.
- Contraste: todas as notas ≥ 4,9 com texto branco; todas as tags de prazo ≥ 6,4.

## Integração com o agente de dados
- Comecei com um tipo provisório e um adaptador local (`from-lead.ts`, lendo o `leads.json`), porque a lib ainda não existia.
- No `pull --rebase` antes do push chegou o porte da M1 (`src/lib`). Troquei para os tipos oficiais e para `buildViews(seed)`, apaguei o adaptador. Lint, build e os 6 testes de paridade passam; a página mostra as mesmas contagens.

## Para os próximos agentes
- Kanban e perfis de acesso usam `<DealCard deal={view} showOffice />` direto com o `DealView`.
