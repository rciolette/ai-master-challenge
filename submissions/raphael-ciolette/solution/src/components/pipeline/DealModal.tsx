"use client";
// Miniatura centralizada do deal: dados completos, motivos da nota, observações, edição e histórico.
// Quem pode editar o quê continua vindo de src/lib (canEdit / canEditField / canReopen).
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useApp } from "@/components/app/AppProvider";
import { Icon } from "@/components/app/icons";
import { ACTION_META, GRADE_META } from "@/components/design/meta";
import { ActionTag, GradeBadge, HygieneTag, TimeTag, ValueTag, formatUSD } from "@/components/tags";
import { DIFFICULTIES, canEdit, canEditField, seed, type DealView, type EditPatch, type Stage } from "@/lib";
import { useEscape } from "./MoveDialog";
import s from "./modal.module.css";

const FIELD_PT: Record<string, string> = {
  stage: "Etapa", engageDate: "Data de engajamento", closeDate: "Data de fechamento", closeValue: "Valor de fechamento",
  lostReason: "Objeção da perda", account: "Conta", product: "Produto", notes: "Observações", agent: "Vendedor",
  difficulty: "Dificuldade", closeNotes: "Observação do fechamento",
};
const STAGE_PT: Record<Stage, string> = { Prospecting: "Prospecção", Engaging: "Em negociação", Won: "Ganho", Lost: "Perdido" };
const fmtDate = (d: string | null | undefined) => (d ? d.split("-").reverse().join("/") : "—");
const pct = (x: number) => `${Math.round(x * 100)}%`;

export interface MoveTarget {
  id: Stage;
  label: string;
}

export function DealModal({
  deal,
  targets,
  onMove,
  onClose,
  onSaved,
  onError,
  pipelineLink = false,
}: {
  deal: DealView;
  /** mostra "Abrir no Pipeline" (fichas abertas fora do Pipeline, ex.: Início) */
  pipelineLink?: boolean;
  /** etapas permitidas para este deal e este perfil (vazio = não move) */
  targets: MoveTarget[];
  onMove: (to: Stage) => void;
  onClose: () => void;
  onSaved: (t: string) => void;
  onError: (t: string) => void;
}) {
  const { user, repo, personas } = useApp();
  const [editing, setEditing] = useState(false);
  const [account, setAccount] = useState(deal.account ?? "");
  const [product, setProduct] = useState(deal.product);
  const [agent, setAgent] = useState(deal.agent);
  const [notes, setNotes] = useState(deal.notes ?? "");
  const closeRef = useRef<HTMLButtonElement>(null);
  useEscape(onClose);
  useEffect(() => closeRef.current?.focus(), []);
  // o deal muda depois de salvar/mover: realinha o formulário
  useEffect(() => {
    setAccount(deal.account ?? "");
    setProduct(deal.product);
    setAgent(deal.agent);
    setNotes(deal.notes ?? "");
  }, [deal]);

  if (!user) return null;
  const can = (f: "account" | "product" | "notes" | "agent") => canEditField(user, deal, f);
  const editable = canEdit(user, deal) && (can("account") || can("product") || can("notes"));
  const history = repo.history(user, deal.id).slice().reverse();
  const teamAgents = seed.team.filter((t) => t.manager === user.name).map((t) => t.agent);
  const nameOf = (id: string) => personas.find((p) => p.id === id)?.name ?? id;
  const acc = deal.account ? seed.accounts.find((a) => a.account === deal.account) : undefined;
  const closed = deal.stage === "Won" || deal.stage === "Lost";

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    const patch: EditPatch = {};
    if (can("account") && account.trim() !== (deal.account ?? "")) patch.account = account;
    if (can("product") && product !== deal.product) patch.product = product;
    if (can("notes") && notes.trim() !== (deal.notes ?? "")) patch.notes = notes;
    if (can("agent") && agent !== deal.agent) patch.agent = agent;
    if (Object.keys(patch).length === 0) return setEditing(false);
    const r = repo.update(user, deal.id, patch);
    if (!r.ok) return onError(r.error);
    onSaved(`Deal #${deal.id} salvo.${r.deal.grade ? ` Nota ${r.deal.grade}, prioridade ${r.deal.rank}º.` : ""}`);
    setEditing(false);
  };

  return (
    <div className={s.overlay} onClick={onClose}>
      <section
        className={s.modal}
        role="dialog"
        aria-modal="true"
        aria-labelledby="deal-title"
        onClick={(e) => e.stopPropagation()}
        style={deal.grade ? ({ "--modal-accent": GRADE_META[deal.grade].cssVar } as React.CSSProperties) : undefined}
      >
        <header className={s.head}>
          {deal.grade && <GradeBadge grade={deal.grade} size="lg" />}
          <div className={s.titles}>
            <h2 id="deal-title" className={deal.hygiene.semConta ? s.missing : undefined}>
              {deal.cardName}
            </h2>
            <p>
              #{deal.id} · {STAGE_PT[deal.stage]}
              {deal.rank !== null && ` · prioridade ${deal.rank}º de 2.089`}
            </p>
          </div>
          <button ref={closeRef} type="button" className={s.close} onClick={onClose} aria-label="Fechar">
            <Icon name="close" size={18} />
          </button>
        </header>

        <div className={s.tags}>
          <ValueTag product={deal.product} value={deal.listPrice} tier={deal.valueTier} />
          {deal.actionTag ? <ActionTag action={deal.actionTag} /> : <TimeTag tag={deal.timeTag} text={deal.timeText} />}
          {deal.hygiene.semConta && <HygieneTag />}
        </div>

        {deal.actionTag && (
          <div className={s.todo}>
            <b>O que fazer: {ACTION_META[deal.actionTag].label}.</b> {ACTION_META[deal.actionTag].initiative}
          </div>
        )}

        {(targets.length > 0 || editable || pipelineLink) && !editing && (
          <div className={s.actions}>
            {targets.length > 0 && (
              <label className={s.move}>
                <span>{closed ? "Reabrir em" : "Mover para"}</span>
                <select value="" onChange={(e) => e.target.value && onMove(e.target.value as Stage)}>
                  <option value="">Escolher etapa…</option>
                  {targets.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.label}
                    </option>
                  ))}
                </select>
              </label>
            )}
            {editable && (
              <button type="button" className={s.primary} onClick={() => setEditing(true)}>
                <Icon name="edit" size={16} />
                Editar
              </button>
            )}
            {pipelineLink && (
              <Link href={`/pipeline?deal=${deal.id}`} className={s.ghost}>
                <Icon name="kanban" size={16} />
                Abrir no Pipeline
              </Link>
            )}
          </div>
        )}

        {editing ? (
          <form className={s.form} onSubmit={save}>
            <label className={s.field}>
              <span>Conta</span>
              <input list="accounts" value={account} onChange={(e) => setAccount(e.target.value)} placeholder="Nome da empresa" disabled={!can("account")} />
              <datalist id="accounts">
                {seed.accounts.map((a) => (
                  <option key={a.account} value={a.account} />
                ))}
              </datalist>
            </label>
            <label className={s.field}>
              <span>Produto</span>
              <select value={product} onChange={(e) => setProduct(e.target.value)} disabled={!can("product")}>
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
              <textarea rows={4} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Próximo passo, contato, objeção…" disabled={!can("notes")} />
            </label>
            <p className={s.hint}>Fica salvo neste navegador. Trocar o produto muda o valor e recalcula a nota.</p>
            <div className={s.formBtns}>
              <button type="button" className={s.ghost} onClick={() => setEditing(false)}>
                Cancelar
              </button>
              <button type="submit" className={s.primary}>
                Salvar
              </button>
            </div>
          </form>
        ) : (
          <div className={s.notes}>
            <h3>Observações</h3>
            <p className={deal.notes ? undefined : s.empty}>{deal.notes || (editable ? "Sem observações. Use Editar para registrar o próximo passo." : "Sem observações.")}</p>
          </div>
        )}

        {closed && deal.closeNotes && (
          <div className={s.notes}>
            <h3>Observação do fechamento</h3>
            <p>{deal.closeNotes}</p>
          </div>
        )}

        {deal.grade && (
          <div className={s.why}>
            <h3>
              Por que nota {deal.grade} · {GRADE_META[deal.grade].label}
            </h3>
            {deal.actionTag && <p className={s.rule}>A ação aparece quando: {ACTION_META[deal.actionTag].rule}.</p>}
            <ul>
              {deal.reasons.map((r) => (
                <li key={r}>{r}</li>
              ))}
            </ul>
          </div>
        )}

        <div className={s.grid}>
          <section>
            <h3>Deal</h3>
            <dl>
              <Row k="Produto" v={`${deal.product} · ${formatUSD(deal.listPrice)}`} />
              <Row k="Engajamento" v={fmtDate(deal.engageDate)} />
              <Row k="Idade" v={deal.ageDays === null ? "sem data" : `${Math.round(deal.ageDays)} dias`} />
              {!closed && <Row k="Chance em 90 dias" v={pct(deal.chance)} />}
              {!closed && <Row k="Valor esperado" v={formatUSD(deal.expectedValue)} />}
              {closed && <Row k="Fechamento" v={fmtDate(deal.closeDate)} />}
              {deal.stage === "Won" && <Row k="Valor fechado" v={formatUSD(deal.closeValue ?? 0)} />}
              {deal.stage === "Lost" && <Row k="Objeção" v={deal.lostReason ?? "não registrada no dataset"} />}
              {closed && <Row k="Dificuldade" v={DIFFICULTIES.find((x) => x.id === deal.difficulty)?.label ?? "não registrada"} />}
            </dl>
          </section>
          <section>
            <h3>Cliente</h3>
            {acc ? (
              <dl>
                <Row k="Conta" v={acc.account} />
                <Row k="Setor" v={acc.sector} />
                <Row k="Receita anual" v={`US$ ${acc.revenue.toLocaleString("pt-BR")} mi`} />
                <Row k="Funcionários" v={acc.employees.toLocaleString("pt-BR")} />
                <Row k="Sede" v={acc.officeLocation} />
                {acc.subsidiaryOf && <Row k="Grupo" v={acc.subsidiaryOf} />}
              </dl>
            ) : (
              <p className={s.empty}>Conta não informada no CRM. Completar o cadastro libera o histórico do cliente.</p>
            )}
          </section>
          <section>
            <h3>Responsável</h3>
            <dl>
              <Row k="Vendedor" v={deal.agent} />
              <Row k="Manager" v={deal.manager} />
              <Row k="Escritório" v={deal.office} />
            </dl>
          </section>
        </div>

        <div className={s.history}>
          <h3>Histórico</h3>
          {history.length === 0 ? (
            <p className={s.empty}>Sem alterações neste navegador.</p>
          ) : (
            <ul>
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
        </div>
      </section>
    </div>
  );
}

function Row({ k, v }: { k: string; v: React.ReactNode }) {
  return (
    <div className={s.row}>
      <dt>{k}</dt>
      <dd>{v}</dd>
    </div>
  );
}
