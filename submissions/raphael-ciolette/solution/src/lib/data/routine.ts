// Rotina diária (pura): com o "hoje" simulado do app, decide quais deals as regras ligadas devem mover.
// Quem aplica é o repositório, só nos deals que o perfil pode editar, e cada movimento entra no histórico.
import type { ActionTag, DealView } from "../types";

export interface RoutineSettings {
  /** encerrar como Perdido os deals em negociação parados há mais de `days` dias (ação "Encerrar") */
  autoClose: { enabled: boolean; days: number };
  /** encerrar também os de valor alto ("Reativar") depois de `days` dias */
  autoCloseHigh: { enabled: boolean; days: number };
}

export const DEFAULT_ROUTINE: RoutineSettings = {
  autoClose: { enabled: false, days: 180 },
  autoCloseHigh: { enabled: false, days: 270 },
};

export const ROUTINE_REASON = "Sem resposta";

export interface RoutineMove {
  id: string;
  closeNotes: string;
}

export interface RoutineLogEntry {
  id: string;
  /** "hoje" simulado em que a rotina rodou */
  today: string;
  /** relógio real (ISO) */
  at: string;
  by: string;
  moved: number;
  /** deals que mudaram de palavra de ação desde o dia anterior */
  changed: number;
  actions: Partial<Record<ActionTag, number>>;
}

export function planRoutine(deals: DealView[], settings: RoutineSettings): RoutineMove[] {
  const out: RoutineMove[] = [];
  for (const d of deals) {
    if (d.stage !== "Engaging" || d.ageDays === null) continue;
    if (settings.autoClose.enabled && d.actionTag === "revisar" && d.ageDays > settings.autoClose.days)
      out.push({ id: d.id, closeNotes: `Encerrado pela rotina diária: ${Math.round(d.ageDays)} dias em negociação (regra: mais de ${settings.autoClose.days}).` });
    else if (settings.autoCloseHigh.enabled && d.actionTag === "reativar" && d.ageDays > settings.autoCloseHigh.days)
      out.push({ id: d.id, closeNotes: `Encerrado pela rotina diária: valor alto sem retomada em ${Math.round(d.ageDays)} dias (regra: mais de ${settings.autoCloseHigh.days}).` });
  }
  return out;
}

export function countActions(deals: DealView[]): Partial<Record<ActionTag, number>> {
  const c: Partial<Record<ActionTag, number>> = {};
  for (const d of deals) if (d.actionTag) c[d.actionTag] = (c[d.actionTag] ?? 0) + 1;
  return c;
}

export function addDays(date: string, n: number): string {
  const t = new Date(`${date}T12:00:00Z`);
  t.setUTCDate(t.getUTCDate() + n);
  return t.toISOString().slice(0, 10);
}
