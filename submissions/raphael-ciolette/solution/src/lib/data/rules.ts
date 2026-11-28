// Regras de movimentação do kanban (app-spec/05). Puras: devolvem o patch do Deal ou um erro em português.
import type { Deal, Stage } from "../types";

export const LOST_REASONS = ["Preço", "Concorrente", "Sem orçamento", "Sem resposta", "Timing", "Outro"] as const;

export interface MoveInput {
  closeValue?: number;
  lostReason?: string;
}

export type MoveResult = { ok: true; patch: Partial<Deal> } | { ok: false, error: string };

/** `isReopen` é checado por quem chama (só manager). */
export function planMove(deal: Deal, to: Stage, today: string, input: MoveInput = {}): MoveResult {
  const from = deal.stage;
  if (from === to) return { ok: false, error: "O deal já está nessa etapa." };

  // Reabrir (Won/Lost → aberto)
  if (from === "Won" || from === "Lost") {
    if (to === "Won" || to === "Lost") return { ok: false, error: "Reabra o deal antes de trocar entre Ganho e Perdido." };
    if (to === "Prospecting" && deal.engageDate) return { ok: false, error: "Deal já engajado: reabra em Engaging." };
    return {
      ok: true,
      patch: { stage: to, closeDate: null, closeValue: null, lostReason: undefined, ...(to === "Engaging" && !deal.engageDate ? { engageDate: today } : {}) },
    };
  }

  switch (to) {
    case "Engaging":
      if (from === "Prospecting") return { ok: true, patch: { stage: "Engaging", engageDate: today } };
      break;
    case "Prospecting":
      return { ok: false, error: "Não é possível voltar um deal engajado para Prospecting." };
    case "Won":
      if (from !== "Engaging") return { ok: false, error: "Engaje o deal antes de marcar como ganho." };
      if (!input.closeValue || input.closeValue <= 0) return { ok: false, error: "Informe o valor de fechamento." };
      return { ok: true, patch: { stage: "Won", closeDate: today, closeValue: Math.round(input.closeValue) } };
    case "Lost":
      if (!input.lostReason) return { ok: false, error: "Escolha o motivo da perda." };
      return { ok: true, patch: { stage: "Lost", closeDate: today, closeValue: 0, lostReason: input.lostReason } };
  }
  return { ok: false, error: `Movimento ${from} → ${to} não permitido.` };
}

export const isReopen = (from: Stage) => from === "Won" || from === "Lost";
