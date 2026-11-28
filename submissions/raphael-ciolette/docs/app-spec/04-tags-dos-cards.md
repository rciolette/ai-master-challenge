# Challenge 003 · Etapa 4 — Tags dos cards (2026-11-28)

> Regras testadas em `scoring/tags.py` contra os 2.089 deals abertos do `leads.json`. Prévia visual: `prints/preview-cards.png` (1 deal real de cada combinação).

## Anatomia do card (fechado)
```
▌(A) Betasoloin                     ← nota (círculo sólido) + nome
▌    #1LY8CAXD · prioridade 1º      ← id + priority_rank
▌    GTK 500 · US$ 26.768 · $$$     ← produto, valor, faixa de valor
▌    [◷ Atenção · janela em 11d] [→ Fechar]   ← prazo + ação
▌    (RD) Rosalina Dieter · West      ⚑ sem conta  ← vendedor, escritório, higiene
```
Borda esquerda na cor da nota: dá para ler a coluna inteira só pela cor.

## 1. Nome do deal
| Caso | Título | Subtítulo |
|---|---|---|
| Tem conta (32%) | nome da empresa | `#id · prioridade Nº` |
| Sem conta (68%) | **Conta não informada** | `#id · prioridade Nº` + tag ⚑ sem conta |

Teste: o fallback repete o mesmo título 1.267 vezes no mesmo vendedor, por isso o `#id` fica sempre visível. Ao preencher a conta no card, o título muda e a tag ⚑ some.

## 2. Nota (A–E) — paleta ajustada
Contraste do texto branco testado (WCAG AA pede ≥ 4,5). As cores atuais de B e C reprovam, então escureci o mesmo tom:

| Nota | Significado | Cor atual | Contraste | **Cor nova** | Contraste | Deals |
|---|---|---|---|---|---|---|
| A | Quente: fechar agora | #DC2626 | 4,83 | **#B91C1C** | 6,47 | 67 |
| B | Aquecendo | #EA580C | 3,56 ✗ | **#C2410C** | 5,18 | 112 |
| C | Morno | #CA8A04 | 2,94 ✗ | **#A16207** | 4,92 | 865 |
| D | Frio | #2563EB | 5,17 | **#1D4ED8** | 6,70 | 925 |
| E | Prospecção de baixo valor | #6B7280 | 4,83 | **#4B5563** | 7,56 | 120 |

## 3. Tag de prazo (pílula clara com ícone, cor diferente da nota)
| Chave | Regra | Texto | Fundo / texto | Deals |
|---|---|---|---|---|
| em_dia | Engaging ≤ 90 dias | `◷ Em dia · 57d` | #DCFCE7 / #166534 | 110 |
| atencao | 91–105 dias | `◷ Atenção · janela em 11d` | #FEF9C3 / #854D0E | 45 |
| janela | 106–138 dias | `⏳ Janela · faltam 18d` | #FFEDD5 / #9A3412 | 143 |
| vencido | > 138 dias (= flag_overdue) | `⚠ Vencido · +239d` | #FEE2E2 / #991B1B | 1.291 |
| prospeccao | Prospecting (sem data) | `○ Prospecção · sem data` | #F3F4F6 / #374151 | 500 |
| ganho / perdido | Won / Lost | `✓ Ganho em 12/out · ciclo 48d` | verde / cinza | 6.711 |

"Atenção" é novo: avisa 15 dias antes de entrar na janela fechando. Não muda a nota.

## 4. Tag de ação (um verbo, contorno neutro)
Derivada só de momento × faixa de valor, então é fixa e explicável (sem IA no app).

| Ação | Regra | Notas | Deals |
|---|---|---|---|
| Fechar | No ciclo · Alto | A | 67 |
| Follow-up | No ciclo · Médio | B | 56 |
| Manter cadência | No ciclo · Baixo | C | 32 |
| Decidir nesta semana | Janela fechando (qualquer valor) | B/C/D | 143 |
| Reativar | Vencido · Alto | C | 563 |
| Revisar ou encerrar | Vencido · Médio/Baixo | D | 728 |
| Engajar | Prospecting · Alto/Médio | C/D | 380 |
| Engajar em lote | Prospecting · Baixo | E | 120 |

**Proposta minha:** dividi o "follow-up de reativação ou revisar" dos vencidos em dois pelo valor. Alto vale o esforço de reativar; médio/baixo é para atualizar ou encerrar e limpar o pipeline.

## 5. Demais tags
- **Produto + valor**: `GTK 500 · US$ 26.768 · $$$` (`$$$` Alto ≥ 3 mil, `$$` Médio, `$` Baixo).
- **Vendedor**: iniciais + nome. Escritório aparece só para manager e diretoria.
- **Higiene**: `⚑ sem conta` (1.425 deals, 68%) discreta, em âmbar escuro, sem cor de fundo para não poluir.

## Testes executados (`scoring/tags.py`)
- Todo deal recebe exatamente 1 nome, 1 nota, 1 prazo e 1 ação. ✓
- `vencido` bate 100% com `flag_overdue`. ✓
- `Engajar em lote` ⇔ nota E. ✓
- Saída por deal: `scoring/tags_preview.csv`.
