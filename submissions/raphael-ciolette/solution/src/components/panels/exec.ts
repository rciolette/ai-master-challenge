// Métricas executivas (Início de diretoria e manager, Painel do time). Puras: só leem DealView.
// O escopo (o que cada perfil vê) já chega filtrado de src/lib.
import type { DealView, Grade } from "@/lib";
import { GRADE_LIST, daysBetween, groupBy, isOpenDeal } from "./metrics";

const sum = (ds: DealView[], f: (d: DealView) => number) => ds.reduce((a, d) => a + f(d), 0);
const avg = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);
const cycle = (d: DealView) => (d.engageDate && d.closeDate ? daysBetween(d.engageDate, d.closeDate) : null);

export interface ExecTotals {
  total: number;
  open: number;
  won: number;
  lost: number;
  revenue: number;
  ticket: number | null;
  winRate: number | null;
  expected: number;
  /** esperado só dos deals em negociação */
  expectedEng: number;
  /** esperado da prospecção (premissa de 41%), mostrado à parte */
  expectedProsp: number;
  prospecting: number;
  openList: number;
  cycle: number | null;
  overdue: number;
}

export function execTotals(deals: DealView[]): ExecTotals {
  const open = deals.filter(isOpenDeal);
  const won = deals.filter((d) => d.stage === "Won");
  const lost = deals.filter((d) => d.stage === "Lost");
  const revenue = sum(won, (d) => d.closeValue ?? 0);
  return {
    total: deals.length,
    open: open.length,
    won: won.length,
    lost: lost.length,
    revenue,
    ticket: won.length ? revenue / won.length : null,
    winRate: won.length + lost.length ? won.length / (won.length + lost.length) : null,
    expected: sum(open, (d) => d.expectedValue),
    expectedEng: sum(open.filter((d) => d.stage === "Engaging"), (d) => d.expectedValue),
    expectedProsp: sum(open.filter((d) => d.stage === "Prospecting"), (d) => d.expectedValue),
    prospecting: open.filter((d) => d.stage === "Prospecting").length,
    openList: sum(open, (d) => d.listPrice),
    cycle: avg(won.map(cycle).filter((x): x is number => x !== null)),
    overdue: open.filter((d) => d.momento === "vencido").length,
  };
}

export interface GroupRow extends ExecTotals {
  name: string;
  /** fechados (ganhos + perdidos): a amostra do win rate */
  closed: number;
  gradeA: number;
}

/** Performance por grupo (regional, manager ou vendedor), ordenada por faturamento. */
export function execByGroup(deals: DealView[], key: (d: DealView) => string): GroupRow[] {
  return [...groupBy(deals, key)]
    .map(([name, ds]) => {
      const t = execTotals(ds);
      return { ...t, name, closed: t.won + t.lost, gradeA: ds.filter((d) => isOpenDeal(d) && d.grade === "A").length };
    })
    .sort((a, b) => b.revenue - a.revenue);
}

export interface GradeRow {
  grade: Grade;
  n: number;
  share: number;
  avgValue: number | null;
  avgChance: number | null;
  expected: number;
}

/** Carteira aberta por lead score (nota A–E): quantidade, peso, valor médio, chance média e receita esperada. */
export function execByGrade(deals: DealView[]): GradeRow[] {
  const open = deals.filter(isOpenDeal);
  return GRADE_LIST.map((g) => {
    const ds = open.filter((d) => d.grade === g);
    return {
      grade: g,
      n: ds.length,
      share: open.length ? ds.length / open.length : 0,
      avgValue: avg(ds.map((d) => d.listPrice)),
      avgChance: avg(ds.map((d) => d.chance)),
      expected: sum(ds, (d) => d.expectedValue),
    };
  });
}

export interface ProductRow {
  product: string;
  won: number;
  revenue: number;
  ticket: number | null;
  closed: number;
  winRate: number | null;
  open: number;
}

/** Produtos: vendas, faturamento, ticket, win rate e carteira aberta. Ordem: faturamento. */
export function execByProduct(deals: DealView[]): ProductRow[] {
  return [...groupBy(deals, (d) => d.product)]
    .map(([product, ds]) => {
      const won = ds.filter((d) => d.stage === "Won");
      const lost = ds.filter((d) => d.stage === "Lost").length;
      const revenue = sum(won, (d) => d.closeValue ?? 0);
      return {
        product,
        won: won.length,
        revenue,
        ticket: won.length ? revenue / won.length : null,
        closed: won.length + lost,
        winRate: won.length + lost ? won.length / (won.length + lost) : null,
        open: ds.filter(isOpenDeal).length,
      };
    })
    .sort((a, b) => b.revenue - a.revenue);
}

/** Faturamento por mês (AAAA-MM), em ordem. */
export function execByMonth(deals: DealView[]): { month: string; revenue: number; n: number }[] {
  return [...groupBy(deals.filter((d) => d.stage === "Won" && d.closeDate), (d) => d.closeDate!.slice(0, 7))]
    .map(([month, ds]) => ({ month, revenue: sum(ds, (d) => d.closeValue ?? 0), n: ds.length }))
    .sort((a, b) => a.month.localeCompare(b.month));
}
