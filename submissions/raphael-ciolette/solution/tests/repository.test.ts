import { beforeEach, describe, expect, it } from "vitest";
import { seed } from "@/lib/data/seed";
import { buildPersonas } from "@/lib/auth/personas";
import { LocalRepository, STORAGE_KEY } from "@/lib/data/local-repository";

class MemStorage {
  m = new Map<string, string>();
  getItem = (k: string) => this.m.get(k) ?? null;
  setItem = (k: string, v: string) => void this.m.set(k, v);
  removeItem = (k: string) => void this.m.delete(k);
}

const personas = buildPersonas(seed.team);
const p = (n: string) => personas.find((x) => x.name === n)!;
const director = personas[0];
let storage: MemStorage;
let repo: LocalRepository;
const fresh = () => new LocalRepository(seed, { storage, now: () => "2026-11-28T12:00:00.000Z" });

beforeEach(() => {
  storage = new MemStorage();
  repo = fresh();
});

const prospect = seed.deals.find((d) => d.stage === "Prospecting")!;
const engaging = seed.deals.find((d) => d.stage === "Engaging" && d.id === "1LY8CAXD")!;

describe("movimentação recalcula a nota", () => {
  it("hoje do app = 2017-12-31", () => expect(repo.today).toBe("2017-12-31"));

  it("Prospecting → Engaging: engageDate = hoje, vira No ciclo, nota e rank recalculados", () => {
    const seller = p(prospect.agent);
    const before = repo.get(seller, prospect.id)!;
    expect(before.momento).toBe("prospecting");
    const r = repo.move(seller, prospect.id, "Engaging");
    expect(r.ok).toBe(true);
    const after = repo.get(seller, prospect.id)!;
    expect(after.engageDate).toBe("2017-12-31");
    expect(after.ageDays).toBe(0);
    expect(after.momento).toBe("no_ciclo");
    expect(after.timeTag).toBe("em_dia");
    expect(after.grade).toBe({ alto: "A", medio: "B", baixo: "C" }[after.valueTier]);
    expect(after.rank).not.toBe(before.rank);
  });

  it("Engaging → Won exige valor; sai do ranking e os ranks seguintes sobem", () => {
    const s = p(engaging.agent);
    expect(repo.get(s, engaging.id)!.rank).toBe(1);
    expect(repo.move(s, engaging.id, "Won").ok).toBe(false);
    expect(repo.move(s, engaging.id, "Won", { closeValue: 26000 }).ok).toBe(false); // falta a dificuldade
    expect(repo.move(s, engaging.id, "Won", { closeValue: 26000, difficulty: "media" }).ok).toBe(true);
    const v = repo.get(s, engaging.id)!;
    expect([v.stage, v.closeDate, v.closeValue, v.grade, v.rank]).toEqual(["Won", "2017-12-31", 26000, null, null]);
    const ranks = repo.list(director).map((d) => d.rank).filter((r) => r !== null) as number[];
    expect(ranks).toHaveLength(2088);
    expect(Math.min(...ranks)).toBe(1);
  });

  it("Lost exige motivo; Engaging → Prospecting bloqueado; reabrir só manager", () => {
    const s = p(engaging.agent);
    expect(repo.move(s, engaging.id, "Prospecting").ok).toBe(false);
    expect(repo.move(s, engaging.id, "Lost").ok).toBe(false);
    expect(repo.move(s, engaging.id, "Lost", { lostReason: "Preço" }).ok).toBe(true);
    expect(repo.move(s, engaging.id, "Engaging").ok).toBe(false);
    const m = p(repo.get(s, engaging.id)!.manager);
    expect(repo.move(m, engaging.id, "Engaging").ok).toBe(true);
    const v = repo.get(m, engaging.id)!;
    expect([v.stage, v.closeDate, v.lostReason, v.grade]).toEqual(["Engaging", null, undefined, "A"]);
  });

  it("diretoria e outro vendedor não mexem", () => {
    expect(repo.move(director, engaging.id, "Lost", { lostReason: "Preço" }).ok).toBe(false);
    const outro = personas.find((x) => x.role === "seller" && x.name !== engaging.agent)!;
    expect(repo.update(outro, engaging.id, { notes: "x" }).ok).toBe(false);
  });
});

describe("persistência (localStorage)", () => {
  it("edição sobrevive a recarregar, gera histórico e some no reset", () => {
    const s = p(prospect.agent);
    const semConta = seed.deals.find((d) => d.agent === prospect.agent && !d.account)!;
    expect(repo.update(s, semConta.id, { account: "Betasoloin", notes: "ligar seg" }).ok).toBe(true);
    expect(JSON.parse(storage.getItem(STORAGE_KEY)!)).toHaveLength(2);

    const reloaded = fresh();
    const v = reloaded.get(s, semConta.id)!;
    expect([v.cardName, v.hygiene.semConta, v.notes, v.updatedBy]).toEqual(["Betasoloin", false, "ligar seg", s.id]);
    expect(reloaded.history(s, semConta.id).map((e) => e.field)).toEqual(["account", "notes"]);

    reloaded.reset();
    expect(storage.getItem(STORAGE_KEY)).toBeNull();
    expect(reloaded.get(s, semConta.id)!.account).toBeNull();
  });

  it("produto inválido e storage corrompido não quebram", () => {
    const s = p(engaging.agent);
    expect(repo.update(s, engaging.id, { product: "Inexistente" }).ok).toBe(false);
    storage.setItem(STORAGE_KEY, "{lixo");
    expect(fresh().list(director)).toHaveLength(8800);
    expect(new LocalRepository(seed, { storage: null }).list(director)).toHaveLength(8800);
  });

  it("subscribe avisa a UI", () => {
    let n = 0;
    const off = repo.subscribe(() => n++);
    repo.update(p(engaging.agent), engaging.id, { notes: "ok" });
    off();
    repo.update(p(engaging.agent), engaging.id, { notes: "ok2" });
    expect(n).toBe(1);
  });
});

describe("ficha de fechamento", () => {
  const s = () => p(engaging.agent);
  it("ganho grava data, produto comprado, dificuldade e observação", () => {
    const r = repo.move(s(), engaging.id, "Won", { closeValue: 600, closeDate: "2017-12-20", product: "GTX Basic", difficulty: "dificil", closeNotes: " pediu desconto " });
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.deal).toMatchObject({ stage: "Won", closeDate: "2017-12-20", product: "GTX Basic", difficulty: "dificil", closeNotes: "pediu desconto", closeValue: 600 });
  });
  it("data fora da janela e produto inválido são recusados", () => {
    expect(repo.move(s(), engaging.id, "Won", { closeValue: 600, difficulty: "facil", closeDate: "2018-01-05" }).ok).toBe(false);
    expect(repo.move(s(), engaging.id, "Won", { closeValue: 600, difficulty: "facil", closeDate: "2000-01-01" }).ok).toBe(false);
    expect(repo.move(s(), engaging.id, "Won", { closeValue: 600, difficulty: "facil", product: "Produto X" }).ok).toBe(false);
  });
  it("perda grava a objeção e reabrir limpa os dados do fechamento", () => {
    const r = repo.move(s(), engaging.id, "Lost", { lostReason: "Decisor não envolvido", difficulty: "dificil", closeNotes: "sem acesso ao diretor" });
    expect(r.ok && r.deal.lostReason).toBe("Decisor não envolvido");
    const m = p(seed.team.find((t) => t.agent === engaging.agent)!.manager);
    const back = repo.move(m, engaging.id, "Engaging");
    expect(back.ok).toBe(true);
    if (back.ok) expect(back.deal.difficulty ?? back.deal.closeNotes ?? back.deal.lostReason).toBeUndefined();
  });
});
