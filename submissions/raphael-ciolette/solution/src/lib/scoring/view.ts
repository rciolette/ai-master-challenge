// Deal (cru) → DealView (derivado). Rodar de novo após qualquer edição ou movimentação:
// o rank é global entre os deals abertos, então recalcula o pipeline inteiro (~9k deals, poucos ms).
import type { Account, DealView, Deal, Office, Product, ScoringConfig, TeamMember } from "../types";
import { ageDays, chanceFor, compareForRank, gradeFor, isOpen, momentoFor, priorityScore, valueTierFor } from "./m1";
import { actionTag, buildContext, cardName, reasons, timeTag } from "./tags";

export interface RefData {
  team: TeamMember[];
  products: Product[];
  accounts: Account[];
  config: ScoringConfig;
}

export function buildViews(deals: Deal[], ref: RefData): DealView[] {
  const cfg = ref.config;
  const team = new Map(ref.team.map((t) => [t.agent, t]));
  const price = new Map(ref.products.map((p) => [p.product, p.listPrice]));
  const sector = new Map(ref.accounts.map((a) => [a.account, a.sector]));
  const ctx = buildContext(deals);

  const views = deals.map((d, seq) => {
    const t = team.get(d.agent);
    const listPrice = price.get(d.product);
    if (!t) throw new Error(`vendedor desconhecido: ${d.agent} (deal ${d.id})`);
    if (listPrice === undefined) throw new Error(`produto desconhecido: ${d.product} (deal ${d.id})`);
    const age = ageDays(d, cfg.today);
    const chance = chanceFor(d.stage, age, cfg);
    const open = isOpen(d.stage);
    const expectedValue = open ? chance * listPrice : d.stage === "Won" ? (d.closeValue ?? listPrice) : 0;
    const momento = momentoFor(d.stage, age, cfg);
    const valueTier = valueTierFor(listPrice, cfg);
    const time = timeTag(d, age, cfg);
    const view: DealView = {
      ...d,
      manager: t.manager,
      office: t.office as Office,
      sector: d.account ? (sector.get(d.account) ?? null) : null,
      listPrice,
      ageDays: age,
      chance,
      expectedValue,
      momento,
      valueTier,
      grade: gradeFor(momento, valueTier, cfg),
      rank: null,
      priorityScore: open ? priorityScore(expectedValue, chance, cfg) : null,
      cardName: cardName(d),
      timeTag: time.tag,
      timeText: time.text,
      actionTag: actionTag(momento, valueTier),
      hygiene: { semConta: !d.account },
      reasons: reasons(d, age, chance, listPrice, ctx, cfg),
    };
    return { view, seq };
  });

  views
    .filter((x) => x.view.grade !== null)
    .sort((a, b) => compareForRank({ ...a.view, seq: a.seq }, { ...b.view, seq: b.seq }, cfg))
    .forEach((x, i) => (x.view.rank = i + 1));

  return views.map((x) => x.view);
}
