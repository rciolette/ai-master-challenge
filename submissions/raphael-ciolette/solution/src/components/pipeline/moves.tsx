"use client";
// Mover deals (arrastar, ficha do deal) com as mesmas regras em qualquer página: etapas permitidas,
// ficha de fechamento para Ganho/Perdido e aviso (toast). A regra de negócio em si continua em src/lib.
import { useEffect, useState } from "react";
import { useApp } from "@/components/app/AppProvider";
import { canEdit, canReopen, type DealView, type MoveInput, type Stage } from "@/lib";
import { MoveDialog, type PendingMove } from "./MoveDialog";
import s from "./pipeline.module.css";

export const STAGES: { id: Stage; label: string }[] = [
  { id: "Prospecting", label: "Prospecção" },
  { id: "Engaging", label: "Em negociação" },
  { id: "Won", label: "Ganho" },
  { id: "Lost", label: "Perdido" },
];

/** Etapas para onde o deal pode ir (mesma regra de lib/data/rules): usada no select, no arrastar e no modal. */
export function allowedTargets(deal: DealView, canReopenDeal: boolean) {
  const closed = deal.stage === "Won" || deal.stage === "Lost";
  return closed
    ? canReopenDeal
      ? STAGES.filter((x) => x.id === "Engaging" || (x.id === "Prospecting" && !deal.engageDate))
      : []
    : STAGES.filter((x) => x.id !== deal.stage && !(deal.stage === "Engaging" && x.id === "Prospecting") && !(deal.stage === "Prospecting" && x.id === "Won"));
}

export function useDealMoves() {
  const { user, repo } = useApp();
  const [pending, setPending] = useState<PendingMove | null>(null);
  const [toast, setToast] = useState<{ ok: boolean; text: string } | null>(null);

  // Toast some 3,5 s depois da última mensagem (um timer antigo não apaga a nova).
  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 3500);
    return () => window.clearTimeout(t);
  }, [toast]);

  const flash = (ok: boolean, text: string) => setToast({ ok, text });

  const targetsFor = (deal: DealView) => (user && canEdit(user, deal) ? allowedTargets(deal, canReopen(user, deal)) : []);

  const doMove = (deal: DealView, to: Stage, input?: MoveInput) => {
    if (!user) return;
    const r = repo.move(user, deal.id, to, input);
    if (!r.ok) return flash(false, r.error);
    const g = r.deal.grade ? ` Nova nota: ${r.deal.grade}.` : "";
    flash(true, `${deal.cardName} movido para ${STAGES.find((x) => x.id === to)!.label}.${g}`);
    setPending(null);
  };

  const requestMove = (deal: DealView, to: Stage) => {
    if (!user || deal.stage === to) return;
    if (!allowedTargets(deal, canReopen(user, deal)).some((x) => x.id === to)) {
      // mesma mensagem da regra de negócio (planMove), sem abrir o modal à toa
      const r = repo.move(user, deal.id, to);
      return flash(false, r.ok ? "Movimento não permitido." : r.error);
    }
    if (to === "Won" || to === "Lost") return setPending({ deal, to });
    doMove(deal, to);
  };

  /** Renderizar depois da ficha do deal: a ficha de fechamento abre por cima dela. */
  const dialogs = (
    <>
      {pending && <MoveDialog pending={pending} onCancel={() => setPending(null)} onConfirm={(input) => doMove(pending.deal, pending.to, input)} />}
      {toast && (
        <div role="status" className={`${s.toast} ${toast.ok ? "" : s.toastErr}`}>
          {toast.text}
        </div>
      )}
    </>
  );

  return { requestMove, targetsFor, flash, dialogs };
}
