# Challenge 003 · Etapa 6 — Estrutura de dados e arquitetura do app (2026-11-28)

> Stack: Next.js (App Router) + React + TypeScript; local primeiro, Vercel depois; sem IA generativa no app.

## Princípio
O Python (`score.py`) continua sendo a fonte da **análise e dos backtests**. Mas como o card é editado e movido, a nota precisa ser **recalculada no app**. Por isso a regra M1 é portada para TypeScript (`lib/scoring`), lendo os mesmos parâmetros de um `scoring-config.json` gerado pelo Python. Um teste de paridade garante que o TS dá a mesma nota e rank do `leads.json` nos 2.089 deals.

## Fluxo
```
data/raw/*.csv ──score.py / build_seed.py──▶ data/seed/{deals,team,products,accounts,scoring-config}.json
                                                    │
                     app (servidor) filtra por perfil ┘──▶ cliente aplica overlay de edições ──▶ lib/scoring recalcula
```

## Tipos (contrato entre os agentes)
```ts
type Stage = 'Prospecting' | 'Engaging' | 'Won' | 'Lost'
type Momento = 'no_ciclo' | 'janela' | 'vencido' | 'prospecting'
type ValueTier = 'alto' | 'medio' | 'baixo'
type Grade = 'A' | 'B' | 'C' | 'D' | 'E'
type TimeTag = 'em_dia' | 'atencao' | 'janela' | 'vencido' | 'prospeccao' | 'ganho' | 'perdido'
type ActionTag = 'fechar' | 'follow_up' | 'cadencia' | 'decidir' | 'reativar' | 'revisar' | 'engajar' | 'engajar_lote'

interface Deal {                 // dado "cru" (seed + edições). Único que é salvo.
  id: string; agent: string; product: string; account: string | null
  stage: Stage; engageDate: string | null; closeDate: string | null; closeValue: number | null
  lostReason?: string; notes?: string; updatedAt?: string; updatedBy?: string
}
interface DealView extends Deal { // derivado, nunca salvo
  manager: string; office: 'Central' | 'East' | 'West'; listPrice: number
  ageDays: number | null; chance: number; expectedValue: number
  momento: Momento | null; valueTier: ValueTier; grade: Grade | null; rank: number | null
  cardName: string; timeTag: TimeTag; timeText: string; actionTag: ActionTag | null
  hygiene: { semConta: boolean }; reasons: string[]
}
interface User { id: string; name: string; role: 'seller' | 'manager' | 'director'; office?: string; manager?: string }
interface DealEvent { id: string; dealId: string; type: 'move' | 'edit'; field: string; from: unknown; to: unknown; at: string; by: string }
interface ScoringConfig { today: string; maxCycle: 138; curve: {maxAge: number; chance: number}[]; prospectChance: number
  valueTiers: { alto: 3000; medio: 500 }; matrix: Record<string, Grade>; palette: Record<Grade, string> }
```

## Fonte dos dados: CSVs versionados no repositório (decidido)
- Os 5 CSVs ficam em `data/raw/` dentro do repo e o seed JSON é gerado no build. O app abre sem login, sem chave e sem internet.
- **API do Kaggle descartada como fonte em tempo real:** ela exige o token pessoal de quem chama (`kaggle.json`). Esse token não pode ir para o navegador, e o avaliador precisaria do próprio. Isso quebraria o "abre sem login".
- **Uso opcional:** um script `scripts/fetch_kaggle.sh` que baixa o dataset com o token de quem roda, para atualizar os CSVs. Fica documentado, mas o app não depende dele.
- Licença: conferir na página do dataset no Kaggle antes de versionar (indicada como CC0, que permite redistribuir) e citar a fonte no README.

## Edição e movimentação sem banco
- O seed é imutável. Cada edição vira um `DealEvent` num **log local** (localStorage). Ao carregar: `seed + eventos = estado atual`, depois `lib/scoring` gera os `DealView`.
- Tudo passa por uma interface `DealRepository` (`list`, `update`, `move`, `history`). Hoje: `LocalRepository`. Botão "Resetar demo" limpa o log.
- **Limite honesto:** sem banco, as edições ficam só no navegador de quem editou. O vendedor move um card e o manager não vê.
- **Quando vale um banco leve:** se a demo precisar que perfis diferentes vejam as mesmas edições. Aí entra Supabase (Postgres + Auth + RLS por escritório), trocando só o repositório (`SupabaseRepository`). Recomendo manter sem banco na submissão e deixar isso documentado como próximo passo.

## Estrutura de pastas (dentro de `submissions/<nome>/`)
```
app/
  page.tsx                    seletor de perfil (sem senha)
  pipeline/page.tsx           kanban
  equipe/page.tsx             manager
  diretoria/page.tsx          diretoria
  api/deals/route.ts          filtra por perfil no servidor
components/
  kanban/  (Board, Column, VirtualList)
  card/    (DealCard, DealDrawer, MoveDialog)
  tags/    (GradeBadge, TimeTag, ActionTag, HygieneTag)
  filters/ (FilterBar, presets)
  charts/  (painéis de equipe e diretoria)
lib/
  scoring/ (config.ts, m1.ts, tags.ts)    regra M1 em TS
  data/    (repository.ts, local-repository.ts, seed.ts)
  auth/    (personas.ts, permissions.ts)
data/raw/          CSVs originais
data/seed/         JSON gerado
scripts/           score.py, build_seed.py, tags.py, backtests
tests/             scoring.parity.test.ts, permissions.test.ts, tags.test.ts
docs/              análise, modelo, process log
```
