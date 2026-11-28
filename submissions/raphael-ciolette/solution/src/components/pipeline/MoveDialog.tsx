"use client";
// Ficha de fechamento: aparece ao marcar Ganho ou Perdido (arrastando ou pela ficha do deal).
// Ganho: valor, produto comprado, data, dificuldade e observação. Perdido: objeção, data, dificuldade e observação.
import { useEffect, useState } from "react";
import { useApp } from "@/components/app/AppProvider";
import { DIFFICULTIES, LOST_REASONS, seed, type DealView, type Difficulty, type MoveInput, type Stage } from "@/lib";
import s from "./closing.module.css";

export interface PendingMove {
  deal: DealView;
  to: Stage;
}

export function MoveDialog({ pending, onCancel, onConfirm }: { pending: PendingMove; onCancel: () => void; onConfirm: (input: MoveInput) => void }) {
  const { repo } = useApp();
  const { deal } = pending;
  const won = pending.to === "Won";
  const today = repo.today;
  const [product, setProduct] = useState(deal.product);
  const listOf = (p: string) => seed.products.find((x) => x.product === p)?.listPrice ?? deal.listPrice;
  const [value, setValue] = useState(String(listOf(deal.product)));
  const [date, setDate] = useState(today);
  const [difficulty, setDifficulty] = useState<Difficulty | "">("");
  const [reason, setReason] = useState("");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");
  useEscape(onCancel);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (won && !difficulty) return setError("Marque o nível de dificuldade.");
    if (!won && !reason) return setError("Escolha a objeção da perda.");
    onConfirm({
      closeDate: date,
      difficulty: difficulty || undefined,
      closeNotes: notes,
      ...(won ? { closeValue: Number(value), product: product !== deal.product ? product : undefined } : { lostReason: reason }),
    });
  };

  return (
    <div className={s.overlay} onClick={onCancel}>
      <form className={s.dialog} role="dialog" aria-modal="true" aria-labelledby="closing-title" onClick={(e) => e.stopPropagation()} onSubmit={submit}>
        <header className={`${s.head} ${won ? s.won : s.lost}`}>
          <h2 id="closing-title">{won ? "Registrar ganho" : "Registrar perda"}</h2>
          <p>
            {deal.cardName} · #{deal.id} · {deal.agent}
          </p>
        </header>

        {won ? (
          <div className={s.row2}>
            <label className={s.field}>
              <span>Produto comprado</span>
              <select
                value={product}
                onChange={(e) => {
                  setProduct(e.target.value);
                  setValue(String(listOf(e.target.value)));
                }}
              >
                {seed.products.map((p) => (
                  <option key={p.product} value={p.product}>
                    {p.product}
                  </option>
                ))}
              </select>
            </label>
            <label className={s.field}>
              <span>Valor fechado (US$)</span>
              <input type="number" min={1} value={value} onChange={(e) => setValue(e.target.value)} required />
              <small>Sugestão: preço de tabela do produto.</small>
            </label>
          </div>
        ) : (
          <fieldset className={s.group}>
            <legend>Objeção da perda</legend>
            <div className={s.chips}>
              {LOST_REASONS.map((r) => (
                <label key={r} className={`${s.chip} ${reason === r ? s.chipOn : ""}`}>
                  <input type="radio" name="reason" value={r} checked={reason === r} onChange={() => setReason(r)} className="sr-only" />
                  {r}
                </label>
              ))}
            </div>
          </fieldset>
        )}

        <div className={s.row2}>
          <label className={s.field}>
            <span>Data do fechamento</span>
            <input type="date" value={date} min={deal.engageDate ?? undefined} max={today} onChange={(e) => setDate(e.target.value)} required />
            <small>Hoje do app: {today.split("-").reverse().join("/")}</small>
          </label>
          <fieldset className={s.group}>
            <legend>Dificuldade{won ? "" : " (opcional)"}</legend>
            <div className={s.segment}>
              {DIFFICULTIES.map((d) => (
                <label key={d.id} className={`${s.seg} ${difficulty === d.id ? s.segOn : ""} ${s[d.id]}`}>
                  <input type="radio" name="difficulty" value={d.id} checked={difficulty === d.id} onChange={() => setDifficulty(d.id)} className="sr-only" />
                  {d.label}
                </label>
              ))}
            </div>
          </fieldset>
        </div>

        <label className={s.field}>
          <span>Observação</span>
          <textarea
            rows={3}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder={won ? "O que fez o cliente fechar, condição negociada…" : "O que aconteceu, o que faria diferente…"}
          />
        </label>

        {error && (
          <p role="alert" className={s.error}>
            {error}
          </p>
        )}
        <div className={s.btns}>
          <button type="button" className={s.ghost} onClick={onCancel}>
            Cancelar
          </button>
          <button type="submit" className={won ? s.primaryWon : s.primaryLost}>
            {won ? "Confirmar ganho" : "Confirmar perda"}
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
