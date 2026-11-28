// Regra M1 (Momento × Valor) portada do scoring/score.py. Parâmetros vêm do scoring-config.json.
// Paridade com o leads.json garantida por tests/scoring.parity.test.ts.
import type { Deal, Grade, Momento, ScoringConfig, Stage, ValueTier } from "../types";

const DAY = 86_400_000;

export function daysBetween(fromIso: string, toIso: string): number {
  return Math.round((Date.parse(toIso + "T00:00:00Z") - Date.parse(fromIso + "T00:00:00Z")) / DAY);
}

export const isOpen = (stage: Stage) => stage === "Prospecting" || stage === "Engaging";

/** Idade do deal: até "hoje" se aberto, até o fechamento se fechado. */
export function ageDays(d: Pick<Deal, "stage" | "engageDate" | "closeDate">, today: string): number | null {
  if (!d.engageDate) return null;
  return daysBetween(d.engageDate, isOpen(d.stage) ? today : (d.closeDate ?? today));
}

/** Chance de ganhar em 90 dias pela idade (bins (a, b] como o pd.cut). */
export function chanceFor(stage: Stage, age: number | null, cfg: ScoringConfig): number {
  if (stage === "Won") return 1;
  if (stage === "Lost") return 0;
  if (stage === "Prospecting" || age === null) return cfg.prospectChance;
  for (const bin of cfg.curve) if (age <= bin.maxAge) return bin.chance;
  return 0;
}

export function momentoFor(stage: Stage, age: number | null, cfg: ScoringConfig): Momento | null {
  if (!isOpen(stage)) return null;
  if (stage === "Prospecting" || age === null) return "prospecting";
  if (age < cfg.janelaFrom) return "no_ciclo";
  if (age <= cfg.maxCycle) return "janela";
  return "vencido";
}

export function valueTierFor(price: number, cfg: ScoringConfig): ValueTier {
  if (price >= cfg.valueTiers.alto) return "alto";
  if (price >= cfg.valueTiers.medio) return "medio";
  return "baixo";
}

export function gradeFor(momento: Momento | null, tier: ValueTier, cfg: ScoringConfig): Grade | null {
  return momento ? cfg.matrix[`${momento}|${tier}`] : null;
}

/** Arredondamento half-even, igual ao numpy .round(). */
export function roundHalfEven(x: number): number {
  const r = Math.round(x);
  return Math.abs(x % 1) === 0.5 && r % 2 !== 0 ? r - 1 : r;
}

/** Score 0–100: receita esperada em escala log com limites fixos. 0 se chance = 0. */
export function priorityScore(expectedValue: number, chance: number, cfg: ScoringConfig): number {
  if (chance <= 0) return 0;
  const s = (100 * (Math.log(expectedValue) - Math.log(cfg.evMin))) / (Math.log(cfg.evMax) - Math.log(cfg.evMin));
  return roundHalfEven(Math.min(100, Math.max(0, s)));
}

export interface Rankable {
  grade: Grade | null;
  momento: Momento | null;
  listPrice: number;
  expectedValue: number;
  /** posição no seed (ordem do CSV): desempate, igual ao sort estável do pandas */
  seq: number;
}

/** Ordem de atendimento: nota → momento → valor (desc) → receita esperada (desc) → ordem do seed. */
export function compareForRank(a: Rankable, b: Rankable, cfg: ScoringConfig): number {
  return (
    (a.grade ?? "Z").localeCompare(b.grade ?? "Z") ||
    cfg.momentoOrder[a.momento!] - cfg.momentoOrder[b.momento!] ||
    b.listPrice - a.listPrice ||
    b.expectedValue - a.expectedValue ||
    a.seq - b.seq
  );
}
