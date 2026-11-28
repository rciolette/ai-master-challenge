// Paridade: a M1 em TypeScript tem que reproduzir o leads.json do Python nos 2.089 deals abertos.
import { describe, expect, it } from "vitest";
import leadsFile from "../../data/processed/leads.json";
import { seed } from "@/lib/data/seed";
import { buildViews } from "@/lib/scoring/view";

const MOMENTO: Record<string, string> = { "No ciclo": "no_ciclo", "Janela fechando": "janela", Vencido: "vencido", Prospecting: "prospecting" };
const TIER: Record<string, string> = { Alto: "alto", Medio: "medio", Baixo: "baixo" };
const leads = (leadsFile as { leads: Record<string, unknown>[] }).leads;
const views = new Map(buildViews(seed.deals, seed).map((v) => [v.id, v]));

describe("paridade TS × score.py", () => {
  it("mesmo conjunto de deals abertos", () => {
    const open = [...views.values()].filter((v) => v.rank !== null);
    expect(open).toHaveLength(2089);
    expect(new Set(open.map((v) => v.id))).toEqual(new Set(leads.map((l) => l.id)));
  });

  it("nota, momento, faixa, rank, score, chance, receita e reasons idênticos", () => {
    const diffs: string[] = [];
    for (const l of leads) {
      const v = views.get(l.id as string)!;
      const got = {
        grade: v.grade, momento: v.momento, tier: v.valueTier, rank: v.rank, score: v.priorityScore,
        age: v.ageDays, chance: Math.round(v.chance * 1000) / 1000, ev: Math.round(v.expectedValue),
        value: v.listPrice, overdue: v.timeTag === "vencido", manager: v.manager, region: v.office,
        reasons: v.reasons,
      };
      const want = {
        grade: l.grade, momento: MOMENTO[l.momento as string], tier: TIER[l.value_tier as string], rank: l.priority_rank,
        score: l.priority_score, age: l.age_days, chance: l.chance, ev: l.expected_value, value: l.value,
        overdue: l.flag_overdue, manager: l.manager, region: l.region, reasons: l.reasons,
      };
      try { expect(got).toEqual(want); } catch { diffs.push(`${l.id}: ${JSON.stringify(got)} != ${JSON.stringify(want)}`); }
    }
    expect(diffs.slice(0, 5)).toEqual([]);
  });

  it("contagens por nota batem com o spec (67/112/865/925/120)", () => {
    const c: Record<string, number> = {};
    for (const v of views.values()) if (v.grade) c[v.grade] = (c[v.grade] ?? 0) + 1;
    expect(c).toEqual({ A: 67, B: 112, C: 865, D: 925, E: 120 });
  });
});

describe("tags do card (app-spec/04)", () => {
  const open = [...views.values()].filter((v) => v.rank !== null);
  const count = (k: (v: (typeof open)[number]) => string | null) =>
    open.reduce<Record<string, number>>((acc, v) => ((acc[k(v)!] = (acc[k(v)!] ?? 0) + 1), acc), {});
  it("prazo", () => expect(count((v) => v.timeTag)).toEqual({ em_dia: 110, atencao: 45, janela: 143, vencido: 1291, prospeccao: 500 }));
  it("ação", () =>
    expect(count((v) => v.actionTag)).toEqual({ fechar: 67, follow_up: 56, cadencia: 32, decidir: 143, reativar: 563, revisar: 728, engajar: 380, engajar_lote: 120 }));
  it("engajar_lote ⇔ nota E; sem conta = 1.425", () => {
    expect(open.every((v) => (v.actionTag === "engajar_lote") === (v.grade === "E"))).toBe(true);
    expect(open.filter((v) => v.hygiene.semConta)).toHaveLength(1425);
    expect(views.get("1LY8CAXD")!.timeText).toBe("Atenção · janela em 11d");
  });
});
