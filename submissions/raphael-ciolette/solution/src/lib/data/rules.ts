// Regras de movimentação do kanban (app-spec/05). Puras: devolvem o patch do Deal ou um erro em português.
import type { Deal, Difficulty, Stage } from "../types";

/** Objeções de perda que o vendedor escolhe ao marcar "Perdido". */
export const LOST_REASONS = [
  "Preço",
  "Concorrente",
  "Sem orçamento",
  "Sem resposta",
  "Timing",
  "Sem fit com o produto",
  "Decisor não envolvido",
  "Outro",
] as const;

export const DIFFICULTIES: { id: Difficulty; label: string }[] = [
  { id: "facil", label: "Fácil" },
  { id: "media", label: "Média" },
  { id: "dificil", label: "Difícil" },
];

export interface MoveInput {
  closeValue?: number;
  lostReason?: string;
  /** data do fechamento (padrão: hoje do app); entre o engajamento e hoje */
  closeDate?: string;
  /** produto comprado, se mudou na hora de fechar (validado pelo repositório) */
  product?: string;
  difficulty?: Difficulty;
  closeNotes?: string;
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
      patch: { stage: to, closeDate: null, closeValue: null, lostReason: undefined, difficulty: undefined, closeNotes: undefined, ...(to === "Engaging" && !deal.engageDate ? { engageDate: today } : {}) },
    };
  }

  // dados do fechamento (ganho ou perda)
  const closeDate = input.closeDate || today;
  if (to === "Won" || to === "Lost") {
    if (closeDate > today) return { ok: false, error: "A data de fechamento não pode ser depois de hoje." };
    if (deal.engageDate && closeDate < deal.engageDate) return { ok: false, error: "A data de fechamento não pode ser antes do engajamento." };
  }
  const extra: Partial<Deal> = {
    ...(input.difficulty ? { difficulty: input.difficulty } : {}),
    ...(input.closeNotes?.trim() ? { closeNotes: input.closeNotes.trim() } : {}),
  };

  switch (to) {
    case "Engaging":
      if (from === "Prospecting") return { ok: true, patch: { stage: "Engaging", engageDate: today } };
      break;
    case "Prospecting":
      return { ok: false, error: "Não é possível voltar um deal engajado para Prospecting." };
    case "Won":
      if (from !== "Engaging") return { ok: false, error: "Engaje o deal antes de marcar como ganho." };
      if (!input.closeValue || input.closeValue <= 0) return { ok: false, error: "Informe o valor de fechamento." };
      if (!input.difficulty) return { ok: false, error: "Marque o nível de dificuldade do fechamento." };
      return {
        ok: true,
        patch: { stage: "Won", closeDate, closeValue: Math.round(input.closeValue), ...(input.product ? { product: input.product } : {}), ...extra },
      };
    case "Lost":
      if (!input.lostReason) return { ok: false, error: "Escolha a objeção da perda." };
      return { ok: true, patch: { stage: "Lost", closeDate: from === "Prospecting" ? today : closeDate, closeValue: 0, lostReason: input.lostReason, ...extra } };
  }
  return { ok: false, error: `Movimento ${from} → ${to} não permitido.` };
}

export const isReopen = (from: Stage) => from === "Won" || from === "Lost";
