"use client";
import { useEffect, useState } from "react";
import { LOST_REASONS, type DealView, type Stage } from "@/lib";
import s from "./pipeline.module.css";

export interface PendingMove {
  deal: DealView;
  to: Stage;
}

export function MoveDialog({ pending, onCancel, onConfirm }: { pending: PendingMove; onCancel: () => void; onConfirm: (input: { closeValue?: number; lostReason?: string }) => void }) {
  const won = pending.to === "Won";
  const [value, setValue] = useState(String(pending.deal.listPrice));
  const [reason, setReason] = useState("");
  useEscape(onCancel);
  return (
    <div className={s.overlay} onClick={onCancel}>
      <form
        className={s.dialog}
        role="dialog"
        aria-modal="true"
        aria-label={won ? "Marcar como ganho" : "Marcar como perdido"}
        onClick={(e) => e.stopPropagation()}
        onSubmit={(e) => {
          e.preventDefault();
          onConfirm(won ? { closeValue: Number(value) } : { lostReason: reason });
        }}
      >
        <h2>{won ? "Marcar como ganho" : "Marcar como perdido"}</h2>
        <p>
          {pending.deal.cardName} · {pending.deal.product} · #{pending.deal.id}
        </p>
        {won ? (
          <label className={s.field}>
            <span>Valor de fechamento (US$)</span>
            <input type="number" min={1} value={value} onChange={(e) => setValue(e.target.value)} autoFocus required />
            <small>Sugestão: preço de tabela.</small>
          </label>
        ) : (
          <fieldset className={s.reasons}>
            <legend>Motivo da perda</legend>
            {LOST_REASONS.map((r) => (
              <label key={r}>
                <input type="radio" name="reason" value={r} checked={reason === r} onChange={() => setReason(r)} required /> {r}
              </label>
            ))}
          </fieldset>
        )}
        <div className={s.dialogBtns}>
          <button type="button" className={s.btn} onClick={onCancel}>
            Cancelar
          </button>
          <button type="submit" className={`${s.btn} ${s.primary}`}>
            Confirmar
          </button>
        </div>
      </form>
    </div>
  );
}

/** Fecha modal/drawer com Esc. */
export function useEscape(onEscape: () => void) {
  useEffect(() => {
    const h = (e: KeyboardEvent) => e.key === "Escape" && onEscape();
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [onEscape]);
}
