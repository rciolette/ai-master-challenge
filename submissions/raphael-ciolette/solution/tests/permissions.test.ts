import { describe, expect, it } from "vitest";
import { seed } from "@/lib/data/seed";
import { buildViews } from "@/lib/scoring/view";
import { buildPersonas } from "@/lib/auth/personas";
import { canAssignTo, canEdit, canEditField, canReopen, scopeDeals } from "@/lib/auth/permissions";

const views = buildViews(seed.deals, seed);
const open = views.filter((v) => v.rank !== null);
const personas = buildPersonas(seed.team);
const byName = (n: string) => personas.find((p) => p.name === n)!;
const director = personas[0];

describe("perfis", () => {
  it("1 diretoria + 6 managers + 35 vendedores", () => {
    expect(personas.filter((p) => p.role === "director")).toHaveLength(1);
    expect(personas.filter((p) => p.role === "manager")).toHaveLength(6);
    expect(personas.filter((p) => p.role === "seller")).toHaveLength(35);
    expect(new Set(personas.map((p) => p.id)).size).toBe(personas.length);
  });
});

describe("escopo de visão", () => {
  it("diretoria vê tudo e não edita", () => {
    expect(scopeDeals(director, views)).toHaveLength(8800);
    expect(views.some((v) => canEdit(director, v))).toBe(false);
  });

  it("manager vê só o time (abertos do spec 05)", () => {
    const esperado = { "Cara Losch": 219, "Celia Rouche": 334, "Dustin Brinkmann": 397, "Melvin Marxen": 511, "Rocco Neubert": 214, "Summer Sewald": 414 };
    for (const [m, n] of Object.entries(esperado)) {
      const vis = scopeDeals(byName(m), open);
      expect(vis).toHaveLength(n);
      expect(vis.every((v) => v.manager === m)).toBe(true);
    }
  });

  it("vendedor vê só os próprios deals (5 sem nenhum deal; 3 só com fechados; 31 a 194 abertos)", () => {
    const sellers = personas.filter((p) => p.role === "seller");
    const counts = sellers.map((s) => scopeDeals(s, open).length);
    for (const s of sellers) expect(scopeDeals(s, views).every((v) => v.agent === s.name)).toBe(true);
    expect(sellers.filter((s) => scopeDeals(s, views).length === 0)).toHaveLength(5);
    expect(counts.filter((c) => c === 0)).toHaveLength(8);
    const comDeals = counts.filter((c) => c > 0);
    expect(Math.min(...comDeals)).toBe(31);
    expect(Math.max(...comDeals)).toBe(194);
  });
});

describe("edição", () => {
  const deal = open.find((v) => v.agent === "Rosalina Dieter")!;
  const seller = byName("Rosalina Dieter");
  const manager = byName(deal.manager);
  const outroManager = personas.find((p) => p.role === "manager" && p.name !== deal.manager)!;

  it("vendedor edita conta/produto/notas, mas não troca vendedor nem reabre", () => {
    expect(canEditField(seller, deal, "account")).toBe(true);
    expect(canEditField(seller, deal, "agent")).toBe(false);
    const won = views.find((v) => v.stage === "Won" && v.agent === seller.name)!;
    expect(canReopen(seller, won)).toBe(false);
    expect(canReopen(manager, won)).toBe(true);
  });

  it("manager troca vendedor só dentro do time", () => {
    const doTime = seed.team.find((t) => t.manager === manager.name && t.agent !== deal.agent)!.agent;
    const foraDoTime = seed.team.find((t) => t.manager !== manager.name)!.agent;
    expect(canAssignTo(manager, deal, doTime, seed.team)).toBe(true);
    expect(canAssignTo(manager, deal, foraDoTime, seed.team)).toBe(false);
    expect(canEdit(outroManager, deal)).toBe(false);
  });
});
