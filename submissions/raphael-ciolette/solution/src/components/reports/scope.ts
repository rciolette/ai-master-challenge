// Escopo e filtros de Vendas e Relatórios como funções puras (testadas em tests/reports-scope.test.ts).
// Regra: os deals chegam de scopeDeals (src/lib/auth) e os filtros só estreitam esse escopo, nunca ampliam.
import type { DealView, TeamMember, User } from "@/lib";

export interface Period {
  id: string;
  label: string;
  from: string;
  to: string;
}

/** Períodos com fechamento no dataset (mar–dez/2017). */
export const PERIODS: Period[] = [
  { id: "2017", label: "2017 (mar–dez)", from: "2017-01-01", to: "2017-12-31" },
  { id: "q4", label: "4º trimestre", from: "2017-10-01", to: "2017-12-31" },
  { id: "q3", label: "3º trimestre", from: "2017-07-01", to: "2017-09-30" },
  { id: "q2", label: "2º trimestre", from: "2017-04-01", to: "2017-06-30" },
  { id: "q1", label: "1º trimestre (mar)", from: "2017-01-01", to: "2017-03-31" },
  { id: "dez", label: "Dezembro", from: "2017-12-01", to: "2017-12-31" },
];

export interface ScopeFilters {
  period: string;
  office: string;
  manager: string;
  agent: string;
  product: string;
  q: string;
}
export const EMPTY_SCOPE: ScopeFilters = { period: "2017", office: "", manager: "", agent: "", product: "", q: "" };

export const periodOf = (id: string) => PERIODS.find((p) => p.id === id) ?? PERIODS[0];
export const inPeriod = (date: string | null, p: Period) => !!date && date >= p.from && date <= p.to;

/** Aplica os filtros sobre o escopo do perfil. Sempre devolve um subconjunto de `scoped`. */
export function applyScopeFilters(scoped: DealView[], f: ScopeFilters): DealView[] {
  const q = f.q.trim().toLowerCase();
  return scoped.filter(
    (d) =>
      (!f.office || d.office === f.office) &&
      (!f.manager || d.manager === f.manager) &&
      (!f.agent || d.agent === f.agent) &&
      (!f.product || d.product === f.product) &&
      (!q || [d.id, d.account ?? "", d.cardName, d.agent].some((t) => t.toLowerCase().includes(q))),
  );
}

/**
 * Opções dos filtros de pessoa pela hierarquia: diretoria escolhe região, manager e vendedor;
 * manager só os vendedores do próprio time; vendedor não tem filtro de pessoa.
 */
export function personOptions(user: User, scoped: DealView[], team: TeamMember[], f: Pick<ScopeFilters, "office" | "manager">) {
  if (user.role === "seller") return { managers: [] as string[], agents: [] as string[] };
  const visible = new Set(scoped.map((d) => d.agent));
  const members = team.filter((t) => visible.has(t.agent) || (user.role === "manager" && t.manager === user.name));
  const managers = user.role === "director" ? [...new Set(members.filter((t) => !f.office || t.office === f.office).map((t) => t.manager))].sort() : [];
  const agents = members
    .filter((t) => (!f.office || t.office === f.office) && (!f.manager || t.manager === f.manager))
    .map((t) => t.agent)
    .sort();
  return { managers, agents };
}

/** Vendas do período (deals ganhos), mais recentes primeiro. */
export const salesOf = (deals: DealView[], p: Period) =>
  deals.filter((d) => d.stage === "Won" && inPeriod(d.closeDate, p)).sort((a, b) => (b.closeDate ?? "").localeCompare(a.closeDate ?? ""));

/** Base do Relatórios: abertos de hoje + fechados no período. */
export const reportBaseOf = (deals: DealView[], p: Period) =>
  deals.filter((d) => d.stage === "Prospecting" || d.stage === "Engaging" || ((d.stage === "Won" || d.stage === "Lost") && inPeriod(d.closeDate, p)));
