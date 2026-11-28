"use client";
import { useState } from "react";
import type { DealView } from "@/lib";
import { ActionTag, AgentChip, GradeBadge, HygieneTag, TimeTag, ValueTag } from "@/components/tags";
import s from "./home.module.css";

export function DealRow({ deal, showAgent }: { deal: DealView; showAgent: boolean }) {
  const [open, setOpen] = useState(false);
  return (
    <li className={s.row}>
      <button type="button" className={s.rowHead} onClick={() => setOpen(!open)} aria-expanded={open}>
        <span className={s.rank}>{deal.rank}º</span>
        {deal.grade && <GradeBadge grade={deal.grade} size="sm" />}
        <span className={s.rowName}>
          <b>{deal.cardName}</b>
          <small>#{deal.id}</small>
        </span>
        <span className={s.rowValue}>
          <ValueTag product={deal.product} value={deal.listPrice} tier={deal.valueTier} />
        </span>
        <span className={s.rowTags}>
          <TimeTag tag={deal.timeTag} text={deal.timeText} />
          {deal.actionTag && <ActionTag action={deal.actionTag} />}
          {deal.hygiene.semConta && <HygieneTag />}
        </span>
        {showAgent && (
          <span className={s.rowAgent}>
            <AgentChip name={deal.agent} />
          </span>
        )}
        <span className={s.rowWhy}>{deal.reasons[0]}</span>
      </button>
      {open && deal.reasons.length > 1 && (
        <ul className={s.why}>
          {deal.reasons.map((r) => (
            <li key={r}>{r}</li>
          ))}
        </ul>
      )}
    </li>
  );
}
