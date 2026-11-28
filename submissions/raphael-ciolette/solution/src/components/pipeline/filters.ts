// Filtros do Pipeline como funções puras (testadas em tests/pipeline-filters.test.ts).
import type { DealView, Stage } from "@/lib";
import { daysBetween } from "@/components/panels/metrics";

export interface Filters {
  office: string;
  manager: string;
  agent: string;
  grade: string;
  product: string;
  /** palavra de ação (ActionTag) */
  action: string;
  q: string;
  closedDays: number; // 0 = todos
}
export const EMPTY_FILTERS: Filters = { office: "", manager: "", agent: "", grade: "", product: "", action: "", q: "", closedDays: 90 };

export const isClosedStage = (d: Pick<DealView, "stage">) => d.stage === "Won" || d.stage === "Lost";

/** Aplica os filtros. Nota e ação só existem nos abertos: não escondem as colunas Ganho e Perdido. */
export function filterDeals(deals: DealView[], f: Filters): DealView[] {
  const q = f.q.trim().toLowerCase();
  return deals.filter(
    (d) =>
      (!f.office || d.office === f.office) &&
      (!f.manager || d.manager === f.manager) &&
      (!f.agent || d.agent === f.agent) &&
      (isClosedStage(d) || !f.grade || d.grade === f.grade) &&
      (!f.product || d.product === f.product) &&
      (isClosedStage(d) || !f.action || d.actionTag === f.action) &&
      (!q || [d.id, d.account ?? "", d.cardName, d.product, d.agent].some((t) => t.toLowerCase().includes(q))),
  );
}

/** Distribui nas 4 colunas: abertos pela ordem de atendimento, fechados do mais recente para o mais antigo. */
export function toColumns(deals: DealView[], closedDays: number, today: string): Map<Stage, DealView[]> {
  const out = new Map<Stage, DealView[]>([
    ["Prospecting", []],
    ["Engaging", []],
    ["Won", []],
    ["Lost", []],
  ]);
  for (const d of deals) {
    if (isClosedStage(d) && closedDays && d.closeDate && daysBetween(d.closeDate, today) > closedDays) continue;
    out.get(d.stage)!.push(d);
  }
  for (const [st, list] of out) {
    if (st === "Won" || st === "Lost") list.sort((a, b) => (b.closeDate ?? "").localeCompare(a.closeDate ?? ""));
    else list.sort((a, b) => (a.rank ?? 0) - (b.rank ?? 0));
  }
  return out;
}
