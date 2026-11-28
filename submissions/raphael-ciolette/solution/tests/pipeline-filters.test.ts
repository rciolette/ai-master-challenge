// Etapas do pipeline e filtros na rotina de cada perfil.
import { describe, expect, it } from "vitest";
import { seed } from "@/lib/data/seed";
import { buildViews } from "@/lib/scoring/view";
import { buildPersonas } from "@/lib/auth/personas";
import { scopeDeals } from "@/lib/auth/permissions";
import { EMPTY_FILTERS, filterDeals, toColumns } from "@/components/pipeline/filters";

const views = buildViews(seed.deals, seed);
const personas = buildPersonas(seed.team);
const byName = (n: string) => personas.find((p) => p.name === n)!;
const today = seed.config.today;

describe("etapas", () => {
  it("cada deal está na etapa coerente com as datas", () => {
    for (const d of views) {
      if (d.stage === "Prospecting") expect(d.engageDate ?? d.closeDate).toBeNull();
      if (d.stage === "Engaging") expect(!!d.engageDate && !d.closeDate).toBe(true);
      if (d.stage === "Won") expect(!!d.closeDate && (d.closeValue ?? 0) > 0).toBe(true);
      if (d.stage === "Lost") expect(!!d.closeDate && (d.closeValue ?? 0) === 0).toBe(true);
    }
  });

  it("colunas sem filtro de período somam o escopo inteiro (diretoria)", () => {
    const cols = toColumns(filterDeals(views, EMPTY_FILTERS), 0, today);
    expect(cols.get("Prospecting")!.length).toBe(500);
    expect(cols.get("Engaging")!.length).toBe(1589);
    expect(cols.get("Won")!.length).toBe(4238);
    expect(cols.get("Lost")!.length).toBe(2473);
  });

  it("abertos seguem a ordem de atendimento e fechados vêm do mais recente", () => {
    const cols = toColumns(views, 0, today);
    const eng = cols.get("Engaging")!.map((d) => d.rank!);
    expect(eng).toEqual([...eng].sort((a, b) => a - b));
    const won = cols.get("Won")!.map((d) => d.closeDate!);
    expect(won).toEqual([...won].sort().reverse());
  });

  it("período de 90 dias só mostra fechados dentro da janela", () => {
    const cols = toColumns(views, 90, today);
    for (const d of [...cols.get("Won")!, ...cols.get("Lost")!]) expect(d.closeDate! >= "2017-10-02").toBe(true);
  });
});

describe("filtros na rotina", () => {
  const anna = scopeDeals(byName("Anna Snelling"), views);
  const dustin = scopeDeals(byName("Dustin Brinkmann"), views);

  it("vendedora: nota A não esconde os fechados", () => {
    const r = filterDeals(anna, { ...EMPTY_FILTERS, grade: "A" });
    expect(r.filter((d) => d.grade).every((d) => d.grade === "A")).toBe(true);
    expect(r.some((d) => d.stage === "Won")).toBe(true);
  });

  it("vendedora: ação Encerrar traz só esses entre os abertos", () => {
    const r = filterDeals(anna, { ...EMPTY_FILTERS, action: "revisar" });
    const open = r.filter((d) => d.stage === "Prospecting" || d.stage === "Engaging");
    expect(open.length).toBeGreaterThan(0);
    expect(open.every((d) => d.actionTag === "revisar")).toBe(true);
  });

  it("manager: filtro por vendedor fica dentro do time", () => {
    const r = filterDeals(dustin, { ...EMPTY_FILTERS, agent: "Anna Snelling" });
    expect(r.length).toBe(anna.length);
    expect(r.every((d) => d.manager === "Dustin Brinkmann")).toBe(true);
  });

  it("busca acha por conta, produto, vendedor e id", () => {
    const d = anna.find((x) => x.account)!;
    expect(filterDeals(anna, { ...EMPTY_FILTERS, q: d.account!.toUpperCase() }).some((x) => x.id === d.id)).toBe(true);
    expect(filterDeals(anna, { ...EMPTY_FILTERS, q: d.id.toLowerCase() }).map((x) => x.id)).toContain(d.id);
    expect(filterDeals(dustin, { ...EMPTY_FILTERS, q: "snelling" }).length).toBe(anna.length);
    expect(filterDeals(anna, { ...EMPTY_FILTERS, q: "gtk 500" }).every((x) => x.product === "GTK 500")).toBe(true);
  });

  it("diretoria: região e manager combinam", () => {
    const r = filterDeals(views, { ...EMPTY_FILTERS, office: "Central", manager: "Dustin Brinkmann" });
    expect(r.length).toBe(dustin.length);
  });
});
