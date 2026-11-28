"use client";
// Linha da fila no Início. A linha inteira abre a ficha do deal (a mesma do Pipeline).
import type { DealView } from "@/lib";
import { ActionTag, AgentChip, GradeBadge, HygieneTag, ValueTag } from "@/components/tags";
import s from "./home.module.css";

export function DealRow({ deal, showAgent, onOpen }: { deal: DealView; showAgent: boolean; onOpen: () => void }) {
  return (
    <li className={s.row}>
      <button type="button" className={s.rowHead} onClick={onOpen} aria-label={`${deal.cardName}, deal ${deal.id}. Abrir ficha`}>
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
    </li>
  );
}
