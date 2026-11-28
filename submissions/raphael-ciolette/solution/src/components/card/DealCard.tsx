"use client";
import { useId, useState } from "react";
import { ACTION_META, GRADE_META } from "../design/meta";
import type { CardDeal } from "../design/types";
import { ActionTag, AgentChip, GradeBadge, HygieneTag, TimeTag, ValueTag, formatUSD } from "../tags";
import s from "./DealCard.module.css";

export interface DealCardProps {
  deal: CardDeal;
  /** Mostra o escritório ao lado do vendedor (manager e diretoria). */
  showOffice?: boolean;
  /** Controlado: força aberto/fechado. Sem isso o card controla o próprio estado. */
  expanded?: boolean;
  defaultExpanded?: boolean;
  onToggle?: (expanded: boolean) => void;
  /** Botões extras no rodapé do card aberto (ex.: Editar, Mover). */
  actions?: React.ReactNode;
}

const pct = (x: number) => `${Math.round(x * 100)}%`;
const STAGE_PT: Record<CardDeal["stage"], string> = {
  Prospecting: "Prospecção",
  Engaging: "Em negociação",
  Won: "Ganho",
  Lost: "Perdido",
};

export function DealCard({ deal, showOffice = false, expanded, defaultExpanded = false, onToggle, actions }: DealCardProps) {
  const [inner, setInner] = useState(defaultExpanded);
  const open = expanded ?? inner;
  const bodyId = useId();
  const toggle = () => {
    setInner(!open);
    onToggle?.(!open);
  };
  const color = deal.grade ? GRADE_META[deal.grade].cssVar : undefined;

  return (
    <article
      className={`${s.card} ${open ? s.open : ""}`}
      style={color ? ({ "--grade-color": color } as React.CSSProperties) : undefined}
      aria-label={`${deal.cardName}, deal ${deal.id}`}
    >
      <button type="button" className={s.head} onClick={toggle} aria-expanded={open} aria-controls={open ? bodyId : undefined}>
        <span className={s.top}>
          {deal.grade && <GradeBadge grade={deal.grade} />}
          <span className={s.titles}>
            <span className={`${s.name} ${deal.hygiene.semConta ? s.nameMissing : ""}`}>{deal.cardName}</span>
            <span className={s.sub}>
              #{deal.id}
              {deal.rank !== null && ` · prioridade ${deal.rank}º`}
            </span>
          </span>
          <span className={s.chev} aria-hidden>
            ▾
          </span>
        </span>
        <span className={s.value}>
          <ValueTag product={deal.product} value={deal.listPrice} tier={deal.valueTier} />
        </span>
        <span className={s.tags}>
          <TimeTag tag={deal.timeTag} text={deal.timeText} />
          {deal.actionTag && <ActionTag action={deal.actionTag} />}
        </span>
        <span className={s.foot}>
          <AgentChip name={deal.agent} office={showOffice ? deal.office : undefined} />
          {deal.hygiene.semConta && <HygieneTag />}
        </span>
      </button>

      {open && (
        <div id={bodyId} className={s.body}>
          {deal.grade && (
            <div className={s.gradeLabel}>
              <b>Nota {deal.grade}</b> · {GRADE_META[deal.grade].label}
              {deal.actionTag && <> · {ACTION_META[deal.actionTag].rule}</>}
            </div>
          )}
          <dl className={s.facts}>
            <div>
              <dt>Etapa</dt>
              <dd>{STAGE_PT[deal.stage]}</dd>
            </div>
            <div>
              <dt>Idade</dt>
              <dd>{deal.ageDays === null ? "sem data" : `${Math.round(deal.ageDays)} dias`}</dd>
            </div>
            <div>
              <dt>Chance (90 dias)</dt>
              <dd>{pct(deal.chance)}</dd>
            </div>
            <div>
              <dt>Valor esperado</dt>
              <dd>{formatUSD(deal.expectedValue)}</dd>
            </div>
            <div>
              <dt>Manager</dt>
              <dd>{deal.manager}</dd>
            </div>
            <div>
              <dt>Setor</dt>
              <dd>{deal.sector ?? "—"}</dd>
            </div>
          </dl>
          {deal.reasons.length > 0 && (
            <div>
              <div className={s.sectionTitle}>Por que esta nota</div>
              <ul className={s.reasons}>
                {deal.reasons.map((r) => (
                  <li key={r}>{r}</li>
                ))}
              </ul>
            </div>
          )}
          {actions && <div className={s.actions}>{actions}</div>}
        </div>
      )}
    </article>
  );
}
