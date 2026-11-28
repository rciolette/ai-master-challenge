import "../design/tokens.css";
import { ACTION_META, GRADE_META, TIME_META, VALUE_META } from "../design/meta";
import type { ActionTag as ActionKey, Grade, TimeTag as TimeKey, ValueTier } from "../design/types";
import s from "./tags.module.css";

const usd = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
export const formatUSD = (v: number) => usd.format(v);

/** Círculo sólido com a nota. Cor = token da nota; texto branco (AA). */
export function GradeBadge({ grade, size = "md" }: { grade: Grade; size?: "sm" | "md" | "lg" }) {
  const m = GRADE_META[grade];
  return (
    <span className={`${s.grade} ${s[size]}`} style={{ background: m.cssVar, color: m.onVar }} title={`Nota ${grade}: ${m.label}`} aria-label={`Nota ${grade}, ${m.label}`}>
      {grade}
    </span>
  );
}

/** Pílula clara de prazo. `text` já vem pronto (ex.: "Atenção · janela em 11d"). */
export function TimeTag({ tag, text }: { tag: TimeKey; text: string }) {
  const m = TIME_META[tag];
  return (
    <span className={s.pill} style={{ background: `var(--time-${tag}-bg)`, color: `var(--time-${tag}-fg)` }}>
      <span aria-hidden>{m.icon}</span>
      {text}
    </span>
  );
}

/** Palavra de ação: o que fazer com o deal. Cor pelo grupo (urgente, avançar, manter, encerrar). */
export function ActionTag({ action }: { action: ActionKey }) {
  const m = ACTION_META[action];
  return (
    <span className={`${s.action} ${s[`tone_${m.tone}`]}`} title={`${m.initiative} (${m.rule})`}>
      <span aria-hidden className={s.actionDot} />
      {m.label}
    </span>
  );
}

/** "GTK 500 · US$ 26.768 · $$$" */
export function ValueTag({ product, value, tier }: { product: string; value: number; tier: ValueTier }) {
  const m = VALUE_META[tier];
  return (
    <span className={s.value}>
      {product} · <b>{formatUSD(value)}</b> ·{" "}
      <span className={s.tier} title={m.label} aria-label={m.label}>
        {m.symbol}
      </span>
    </span>
  );
}

export function HygieneTag({ label = "sem conta" }: { label?: string }) {
  return (
    <span className={s.hygiene} title="Completar o cadastro da conta no CRM">
      <span aria-hidden>⚑</span> {label}
    </span>
  );
}

export function initials(name: string) {
  const p = name.trim().split(/\s+/);
  return ((p[0]?.[0] ?? "") + (p.length > 1 ? p[p.length - 1][0] : "")).toUpperCase();
}

/** Vendedor; o escritório só aparece para manager/diretoria (`office`). */
export function AgentChip({ name, office }: { name: string; office?: string }) {
  return (
    <span className={s.agent}>
      <span className={s.avatar} aria-hidden>
        {initials(name)}
      </span>
      <span className={s.agentName}>
        {name}
        {office ? ` · ${office}` : ""}
      </span>
    </span>
  );
}
