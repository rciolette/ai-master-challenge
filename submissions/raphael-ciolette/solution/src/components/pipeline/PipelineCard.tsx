"use client";
// Card simplificado do kanban: o card inteiro é o botão (abre a miniatura com tudo). Sem botões internos.
import type { DealView } from "@/lib";
import { GRADE_META } from "@/components/design/meta";
import { ActionTag, AgentChip, GradeBadge, TimeTag, formatUSD } from "@/components/tags";
import s from "./card.module.css";

export function PipelineCard({ deal, showOffice, onOpen }: { deal: DealView; showOffice: boolean; onOpen: () => void }) {
  const closed = deal.stage === "Won" || deal.stage === "Lost";
  const value = deal.stage === "Won" ? (deal.closeValue ?? deal.listPrice) : deal.listPrice;
  const color = deal.grade ? GRADE_META[deal.grade].cssVar : "var(--ds-border)";
  return (
    <button
      type="button"
      className={s.card}
      style={{ "--card-accent": color } as React.CSSProperties}
      onClick={onOpen}
      aria-label={`${deal.cardName}, deal ${deal.id}${deal.grade ? `, nota ${deal.grade}` : ""}. Abrir detalhes`}
    >
      <span className={s.top}>
        {deal.grade && <GradeBadge grade={deal.grade} size="sm" />}
        <span className={`${s.name} ${deal.hygiene.semConta ? s.missing : ""}`}>{deal.cardName}</span>
      </span>
      <span className={s.line}>
        <span className={s.product}>{deal.product}</span>
        <b className={s.value}>{formatUSD(value)}</b>
      </span>
      <span className={s.foot}>
        {closed || !deal.actionTag ? <TimeTag tag={deal.timeTag} text={deal.timeText} /> : <ActionTag action={deal.actionTag} />}
        {!closed && <AgentChip name={deal.agent} office={showOffice ? deal.office : undefined} />}
        {closed && showOffice && <span className={s.agent}>{deal.agent}</span>}
      </span>
    </button>
  );
}
