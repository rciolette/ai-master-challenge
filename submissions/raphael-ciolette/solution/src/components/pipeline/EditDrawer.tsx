"use client";
import { useState } from "react";
import { DealCard } from "@/components/card/DealCard";
import { useApp } from "@/components/app/AppProvider";
import { canEditField, seed, type DealView, type EditPatch } from "@/lib";
import { useEscape } from "./MoveDialog";
import s from "./pipeline.module.css";

const FIELD_PT: Record<string, string> = {
  stage: "Etapa", engageDate: "Data de engajamento", closeDate: "Data de fechamento", closeValue: "Valor de fechamento",
  lostReason: "Motivo da perda", account: "Conta", product: "Produto", notes: "Observações", agent: "Vendedor",
};

export function EditDrawer({ deal, onClose, onSaved, onError }: { deal: DealView; onClose: () => void; onSaved: (t: string) => void; onError: (t: string) => void }) {
  const { user, repo, personas } = useApp();
  const [account, setAccount] = useState(deal.account ?? "");
  const [product, setProduct] = useState(deal.product);
  const [agent, setAgent] = useState(deal.agent);
  const [notes, setNotes] = useState(deal.notes ?? "");
  useEscape(onClose);
  if (!user) return null;
  const can = (f: "account" | "product" | "notes" | "agent") => canEditField(user, deal, f);
  const anyEdit = can("account") || can("product") || can("notes");
  const history = repo.history(user, deal.id).slice().reverse();
  const teamAgents = seed.team.filter((t) => t.manager === user.name).map((t) => t.agent);
  const nameOf = (id: string) => personas.find((p) => p.id === id)?.name ?? id;

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    const patch: EditPatch = {};
    if (can("account") && account.trim() !== (deal.account ?? "")) patch.account = account;
    if (can("product") && product !== deal.product) patch.product = product;
    if (can("notes") && notes.trim() !== (deal.notes ?? "")) patch.notes = notes;
    if (can("agent") && agent !== deal.agent) patch.agent = agent;
    if (Object.keys(patch).length === 0) return onClose();
    const r = repo.update(user, deal.id, patch);
    if (!r.ok) return onError(r.error);
    onSaved(`Deal #${deal.id} salvo.${r.deal.grade ? ` Nota ${r.deal.grade}, prioridade ${r.deal.rank}º.` : ""}`);
    onClose();
  };

  return (
    <div className={s.overlay} onClick={onClose}>
      <aside className={s.drawer} role="dialog" aria-modal="true" aria-label={`Deal ${deal.id}`} onClick={(e) => e.stopPropagation()}>
        <div className={s.drawerHead}>
          <h2>Deal #{deal.id}</h2>
          <button type="button" className={s.btn} onClick={onClose} aria-label="Fechar">
            ✕
          </button>
        </div>
        <DealCard deal={deal} showOffice={user.role !== "seller"} defaultExpanded />
        {anyEdit ? (
          <form className={s.form} onSubmit={save}>
            <label className={s.field}>
              <span>Conta</span>
              <input list="accounts" value={account} onChange={(e) => setAccount(e.target.value)} placeholder="Nome da empresa" />
              <datalist id="accounts">
                {seed.accounts.map((a) => (
                  <option key={a.account} value={a.account} />
                ))}
              </datalist>
            </label>
            <label className={s.field}>
              <span>Produto</span>
              <select value={product} onChange={(e) => setProduct(e.target.value)}>
                {seed.products.map((p) => (
                  <option key={p.product} value={p.product}>
                    {p.product} · US$ {p.listPrice.toLocaleString("pt-BR")}
                  </option>
                ))}
              </select>
            </label>
            {can("agent") && (
              <label className={s.field}>
                <span>Vendedor (só manager)</span>
                <select value={agent} onChange={(e) => setAgent(e.target.value)}>
                  {teamAgents.map((a) => (
                    <option key={a}>{a}</option>
                  ))}
                </select>
              </label>
            )}
            <label className={s.field}>
              <span>Observações</span>
              <textarea rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Próximo passo, contato, objeção…" />
            </label>
            <p className={s.hint}>As edições ficam salvas neste navegador. Trocar o produto muda o valor e recalcula a nota.</p>
            <div className={s.dialogBtns}>
              <button type="button" className={s.btn} onClick={onClose}>
                Cancelar
              </button>
              <button type="submit" className={`${s.btn} ${s.primary}`}>
                Salvar
              </button>
            </div>
          </form>
        ) : (
          <p className={s.hint}>Seu perfil só pode ler este deal.</p>
        )}
        <h3 className={s.histTitle}>Histórico</h3>
        {history.length === 0 ? (
          <p className={s.hint}>Sem alterações neste navegador.</p>
        ) : (
          <ul className={s.history}>
            {history.map((h) => (
              <li key={h.id}>
                <b>{FIELD_PT[h.field] ?? h.field}</b>: {String(h.from ?? "—")} → {String(h.to ?? "—")}
                <small>
                  {nameOf(h.by)} · {new Date(h.at).toLocaleString("pt-BR")}
                </small>
              </li>
            ))}
          </ul>
        )}
      </aside>
    </div>
  );
}
