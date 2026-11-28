// Vendas e Relatórios respeitam a hierarquia: vendedor só os próprios deals, manager só o time, diretoria tudo.
// Os filtros só estreitam o escopo de scopeDeals, nunca ampliam.
import { describe, expect, it } from "vitest";
import { seed } from "@/lib/data/seed";
import { buildViews } from "@/lib/scoring/view";
import { buildPersonas } from "@/lib/auth/personas";
import { scopeDeals } from "@/lib/auth/permissions";
import { EMPTY_SCOPE, PERIODS, applyScopeFilters, periodOf, personOptions, reportBaseOf, salesOf, type ScopeFilters } from "@/components/reports/scope";

const views = buildViews(seed.deals, seed);
const personas = buildPersonas(seed.team);
const director = personas[0];
const managers = personas.filter((p) => p.role === "manager");
const sellers = personas.filter((p) => p.role === "seller");
const year = periodOf("2017");

const anna = sellers.find((p) => p.name === "Anna Snelling")!;
const dustin = managers.find((p) => p.name === "Dustin Brinkmann")!;
const ids = (ds: { id: string }[]) => new Set(ds.map((d) => d.id));
const subset = (a: { id: string }[], b: { id: string }[]) => {
  const B = ids(b);
  return a.every((d) => B.has(d.id));
};

describe("escopo por perfil em Vendas e Relatórios", () => {
  it("vendedor: vendas e relatório só com os próprios deals (todos os 35)", () => {
    for (const s of sellers) {
      const scoped = scopeDeals(s, views);
      expect(salesOf(scoped, year).every((d) => d.agent === s.name)).toBe(true);
      expect(reportBaseOf(scoped, year).every((d) => d.agent === s.name)).toBe(true);
    }
  });
  it("manager: só o time (os 6), e a soma dos 6 é a operação inteira", () => {
    let total = 0;
    for (const m of managers) {
      const scoped = scopeDeals(m, views);
      expect(scoped.every((d) => d.manager === m.name)).toBe(true);
      expect(salesOf(scoped, year).every((d) => d.manager === m.name)).toBe(true);
      total += scoped.length;
    }
    expect(total).toBe(8800);
  });
  it("diretoria: tudo (8.800 deals, 4.238 vendas em 2017)", () => {
    const scoped = scopeDeals(director, views);
    expect(scoped).toHaveLength(8800);
    expect(salesOf(scoped, year)).toHaveLength(4238);
    expect(reportBaseOf(scoped, year)).toHaveLength(2089 + 4238 + 2473);
  });
});

describe("filtros só estreitam o escopo", () => {
  const tries: Partial<ScopeFilters>[] = [
    { agent: "Anna Snelling" },
    { agent: "Boris Faz" }, // de outro escritório e outro time
    { manager: "Rocco Neubert" },
    { office: "West" },
    { product: "GTK 500" },
    { q: "acme" },
    { office: "East", manager: "Dustin Brinkmann" }, // combinação impossível
  ];
  for (const user of [anna, dustin, director]) {
    it(`${user.name}: qualquer filtro devolve um subconjunto do próprio escopo`, () => {
      const scoped = scopeDeals(user, views);
      for (const t of tries) {
        const r = applyScopeFilters(scoped, { ...EMPTY_SCOPE, ...t });
        expect(subset(r, scoped)).toBe(true);
        for (const p of PERIODS) {
          expect(subset(salesOf(r, p), scoped)).toBe(true);
          expect(subset(reportBaseOf(r, p), scoped)).toBe(true);
        }
      }
    });
  }
  it("manager filtrando vendedor de outro time não vê nada", () => {
    const r = applyScopeFilters(scopeDeals(dustin, views), { ...EMPTY_SCOPE, agent: "Boris Faz" });
    expect(r).toHaveLength(0);
  });
  it("sem filtro, o resultado é o escopo inteiro", () => {
    for (const user of [anna, dustin, director]) {
      const scoped = scopeDeals(user, views);
      expect(applyScopeFilters(scoped, EMPTY_SCOPE)).toHaveLength(scoped.length);
    }
  });
});

describe("opções dos filtros de pessoa seguem a hierarquia", () => {
  it("vendedor não tem filtro de pessoa", () => {
    expect(personOptions(anna, scopeDeals(anna, views), seed.team, EMPTY_SCOPE)).toEqual({ managers: [], agents: [] });
  });
  it("manager só lista vendedores do time e nenhum manager", () => {
    const o = personOptions(dustin, scopeDeals(dustin, views), seed.team, EMPTY_SCOPE);
    const team = seed.team.filter((t) => t.manager === "Dustin Brinkmann").map((t) => t.agent).sort();
    expect(o.managers).toEqual([]);
    expect(o.agents).toEqual(team);
  });
  it("diretoria lista os 6 managers; com região, só os daquela região", () => {
    const scoped = scopeDeals(director, views);
    expect(personOptions(director, scoped, seed.team, EMPTY_SCOPE).managers).toHaveLength(6);
    const west = personOptions(director, scoped, seed.team, { office: "West", manager: "" });
    expect(west.managers.every((m) => seed.team.some((t) => t.manager === m && t.office === "West"))).toBe(true);
    expect(west.agents.every((a) => seed.team.find((t) => t.agent === a)!.office === "West")).toBe(true);
  });
});
