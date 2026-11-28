// Tipos dos componentes visuais = contrato oficial de src/lib/types.ts.
// O card só depende deste subconjunto do DealView.
import type { DealView } from "@/lib/types";
export type { ActionTag, Grade, Momento, Stage, TimeTag, ValueTier } from "@/lib/types";

export type CardDeal = Pick<
  DealView,
  | "id" | "cardName" | "account" | "agent" | "manager" | "office" | "product" | "sector" | "stage"
  | "listPrice" | "ageDays" | "chance" | "expectedValue" | "momento" | "valueTier" | "grade" | "rank"
  | "timeTag" | "timeText" | "actionTag" | "hygiene" | "reasons"
>;
