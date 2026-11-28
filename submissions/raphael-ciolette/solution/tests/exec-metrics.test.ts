// Métricas do Início executivo: os totais batem com o dataset e as quebras somam o todo.
import { describe, expect, it } from "vitest";
import { seed } from "@/lib/data/seed";
import { buildViews } from "@/lib/scoring/view";
import { buildPersonas } from "@/lib/auth/personas";
import { scopeDeals } from "@/lib/auth/permissions";
import { execByGrade, execByGroup, execByMonth, execByProduct, execTotals } from "@/components/panels/exec";

const views = buildViews(seed.deals, seed);
const personas = buildPersonas(seed.team);
const director = personas[0];
const dustin = personas.find((p) => p.name === "Dustin Brinkmann")!;
const revenueCsv = seed.deals.filter((d) => d.stage === "Won").reduce((a, d) => a + (d.closeValue ?? 0), 0);

describe("diretoria: operação inteira", () => {
  const all = scopeDeals(director, views);
  const t = execTotals(all);
  it("totais do dataset", () => {
    expect(t).toMatchObject({ total: 8800, open: 2089, won: 4238, lost: 2473 });
    expect(t.revenue).toBe(revenueCsv);
    expect(t.ticket).toBeCloseTo(revenueCsv / 4238, 6);
  });
  it("as 3 regionais somam a operação", () => {
    const rows = execByGroup(all, (d) => d.office);
    expect(rows.map((r) => r.name).sort()).toEqual(["Central", "East", "West"]);
    expect(rows.reduce((a, r) => a + r.revenue, 0)).toBe(t.revenue);
    expect(rows.reduce((a, r) => a + r.open, 0)).toBe(t.open);
    expect(rows[0].revenue).toBeGreaterThanOrEqual(rows[1].revenue);
  });
  it("lead score: notas somam a carteira aberta e A tem o maior valor médio", () => {
    const g = execByGrade(all);
    expect(g.reduce((a, r) => a + r.n, 0)).toBe(2089);
    expect(g.map((r) => r.n)).toEqual([67, 112, 865, 925, 120]);
    expect(g[0].avgValue!).toBeGreaterThan(g[4].avgValue!);
  });
  it("produtos somam as vendas; faturamento por mês soma o total", () => {
    const p = execByProduct(all);
    expect(p).toHaveLength(7);
    expect(p.reduce((a, r) => a + r.won, 0)).toBe(4238);
    const m = execByMonth(all);
    expect(m.reduce((a, r) => a + r.revenue, 0)).toBe(revenueCsv);
    expect(m[0].month).toBe("2017-03");
  });
});

describe("manager: só o time", () => {
  const team = scopeDeals(dustin, views);
  it("vendedores do time somam o escopo do manager", () => {
    const rows = execByGroup(team, (d) => d.agent);
    const t = execTotals(team);
    expect(rows.every((r) => team.some((d) => d.agent === r.name))).toBe(true);
    expect(rows.reduce((a, r) => a + r.total, 0)).toBe(t.total);
    expect(new Set(team.map((d) => d.manager))).toEqual(new Set(["Dustin Brinkmann"]));
  });
});
