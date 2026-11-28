# Challenge 003 · Etapa 5 — Kanban, filtros e perfis de acesso (2026-11-28)

## Colunas
| Coluna | Deals | Cabeçalho | Ordem padrão |
|---|---|---|---|
| Prospecting | 500 (todos no escritório Central) | qtd · receita esperada | priority_rank |
| Engaging | 1.589 | qtd · receita esperada · nº vencidos | priority_rank |
| Won | 4.238 | qtd · receita fechada | data de fechamento (recente primeiro) |
| Lost | 2.473 | qtd · valor perdido | data de fechamento |

- Engaging tem 1.589 cards: **lista virtualizada** e agrupamento opcional por nota (faixas recolhíveis A → E).
- Won/Lost abrem filtradas nos **últimos 90 dias** (1.973 deals) para não travar a tela; período ajustável.
- Achado: East e West não têm nenhum Prospecting. Vendedores e managers desses escritórios veem a coluna vazia com a mensagem "Nenhum deal em prospecção".

## Card expandido (drawer lateral)
- Cabeçalho: nota, nome, id, prioridade.
- **Por que essa nota**: `reasons` do score (idade e chance, valor, contexto do vendedor no produto, alerta de conta).
- Números: chance em 90 dias, receita esperada, idade, momento.
- Campos editáveis: conta, produto, vendedor (só manager), observações, valor de fechamento e motivo da perda (ao mover).
- Histórico: quem moveu/editou e quando.

## Movimentação (drag and drop) e regras
| De → Para | O que acontece |
|---|---|
| Prospecting → Engaging | `engage_date` = hoje; recalcula momento, nota e ação (vira "No ciclo") |
| Engaging → Won | pede `close_value` (sugere o preço de tabela); `close_date` = hoje; sai do ranking |
| Engaging/Prospecting → Lost | pede motivo (lista curta); `close_date` = hoje |
| Engaging → Prospecting | bloqueado |
| Won/Lost → reabrir | só manager |
Toda movimentação e edição gera um evento no histórico e **recalcula a nota no próprio app** (mesma regra M1 do Python).

"Hoje" do app = **2017-12-31** (data de referência do dataset), configurável. Sem isso, todos os deals ficariam vencidos.

## Filtros (barra superior, valem para todas as colunas, salvos na URL)
Escritório · Manager · Vendedor · Nota · Prazo (em dia / atenção / janela / vencido / prospecção) · Ação · Produto · Faixa de valor · Conta (com / sem) · Setor · Período de fechamento (Won/Lost) · Busca por empresa ou id.
Atalhos prontos: "Minha semana" (A + B + Decidir), "Vencidos de valor alto" (Reativar), "Higiene" (sem conta).

## Perfis de acesso
sales_teams: 35 vendedores, 6 managers, 3 escritórios (Central 11, East 12, West 12). 5 vendedores não têm nenhum deal (Carl Lin, Carol Thompson, Elizabeth Anderson, Mei-Mei Johns, Natalya Ivanova).

**Como o deal chega ao escritório (checado nos CSVs):** todo deal tem `sales_agent` no `sales_pipeline.csv` (8.800 de 8.800, 100% batem com `sales_teams.csv`). O escritório e o manager vêm do vendedor: `deal → sales_agent → regional_office / manager`. Não há vínculo direto deal → escritório.

| Perfil | Vê | Edita/move | Telas |
|---|---|---|---|
| Vendedor | só os **próprios deals** (`sales_agent` = ele): 31 a 194 abertos por vendedor, média 77 | os próprios deals | Pipeline (já ordenado por prioridade), Minha semana |
| Manager | deals e resultados **do seu time** (Cara Losch 219 abertos, Celia Rouche 334, Dustin Brinkmann 397, Melvin Marxen 511, Rocco Neubert 214, Summer Sewald 414) | todos do time (inclui trocar vendedor dentro do time e reabrir) | Pipeline, Equipe (ranking por vendedor: pipeline, ganho, win rate, vencidos, higiene) |
| Diretoria | todos (leitura) | nada | Diretoria (comparativo dos 3 escritórios e de cada vendedor) + Pipeline em leitura |

Decisão do Raphael (2026-11-28): vendedor vê só os próprios deals; manager vê só o time; diretoria vê tudo; **sem login nem senha**. Regra única de filtro: `vendedor → sales_agent`, `manager → manager`, `diretoria → sem filtro`.

Efeito: 5 vendedores sem nenhum deal veem o pipeline vazio (mensagem "Sem deals atribuídos"); filtros de escritório, manager e vendedor ficam ocultos para o vendedor.

**Sem login:** a primeira tela é um seletor de perfil ("Ver como: vendedor X / manager Y / diretoria"), sem senha, trocável a qualquer momento. É uma simulação de perfis para a demo, não segurança real; isso fica documentado.
