// Data simulada e rotina diária.
import { beforeEach, describe, expect, it } from "vitest";
import { seed } from "@/lib/data/seed";
import { buildPersonas } from "@/lib/auth/personas";
import { LocalRepository, ROUTINE_USER } from "@/lib/data/local-repository";
import { DEFAULT_ROUTINE, addDays } from "@/lib/data/routine";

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

describe("data simulada", () => {
  it("só anda para frente e recalcula a idade", () => {
    const anna = p("Anna Snelling");
    const before = repo.list(anna).find((d) => d.stage === "Engaging")!;
    expect(repo.setToday("2017-12-01").ok).toBe(false);
    expect(repo.setToday("2018-01-10").ok).toBe(true);
    const after = repo.get(anna, before.id)!;
    expect(after.ageDays).toBe((before.ageDays ?? 0) + 10);
    expect(repo.today).toBe("2018-01-10");
  });
  it("sobrevive a recarregar e some no reset", () => {
    repo.setToday("2018-02-01");
    expect(fresh().today).toBe("2018-02-01");
    repo.reset();
    expect(fresh().today).toBe("2017-12-31");
  });
  it("addDays atravessa o ano", () => expect(addDays("2017-12-31", 1)).toBe("2018-01-01"));
});

describe("rotina diária", () => {
  const dustin = () => p("Dustin Brinkmann");
  it("com as regras desligadas não move nada, mas registra o dia", () => {
    const open = repo.list(dustin()).filter((d) => d.stage === "Engaging").length;
    const e = repo.runRoutine(dustin(), DEFAULT_ROUTINE);
    expect(e.moved).toBe(0);
    expect(repo.list(dustin()).filter((d) => d.stage === "Engaging").length).toBe(open);
    expect(repo.routineLog[0].today).toBe("2017-12-31");
  });
  it("encerrar parados move só os de ação Encerrar acima do prazo, com histórico da rotina", () => {
    const settings = { ...DEFAULT_ROUTINE, autoClose: { enabled: true, days: 150 } };
    const target = repo.list(dustin()).filter((d) => d.stage === "Engaging" && d.actionTag === "revisar" && (d.ageDays ?? 0) > 150);
    const e = repo.runRoutine(dustin(), settings);
    expect(e.moved).toBe(target.length);
    const moved = repo.get(dustin(), target[0].id)!;
    expect(moved).toMatchObject({ stage: "Lost", lostReason: "Sem resposta" });
    expect(repo.history(dustin(), moved.id).some((h) => h.by === ROUTINE_USER)).toBe(true);
  });
  it("diretoria (só leitura) não move nada", () => {
    const settings = { ...DEFAULT_ROUTINE, autoClose: { enabled: true, days: 140 } };
    expect(repo.runRoutine(director, settings).moved).toBe(0);
  });
  it("avançar 3 dias gera 3 registros e conta mudanças de ação", () => {
    const log = repo.advance(dustin(), 3, DEFAULT_ROUTINE);
    expect(log).toHaveLength(3);
    expect(repo.today).toBe("2018-01-03");
    expect(log.every((e) => e.changed >= 0)).toBe(true);
  });
});
