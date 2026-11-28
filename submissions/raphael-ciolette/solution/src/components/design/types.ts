// TIPO PROVISÓRIO LOCAL dos componentes visuais.
// Espelha o contrato de docs/app-spec/06-arquitetura-de-dados.md (DealView).
// Quando a lib de dados (src/lib) publicar os tipos oficiais, trocar estes
// imports por "@/lib/..." e apagar este arquivo. Os componentes só dependem
// dos campos de CardDeal, não do leads.json.
export type Grade = "A" | "B" | "C" | "D" | "E";
export type Stage = "Prospecting" | "Engaging" | "Won" | "Lost";
export type Momento = "no_ciclo" | "janela" | "vencido" | "prospecting";
export type ValueTier = "alto" | "medio" | "baixo";
export type TimeTag = "em_dia" | "atencao" | "janela" | "vencido" | "prospeccao" | "ganho" | "perdido";
export type ActionTag =
  | "fechar" | "follow_up" | "cadencia" | "decidir"
  | "reativar" | "revisar" | "engajar" | "engajar_lote";

/** Subconjunto de DealView que o card precisa para renderizar. */
export interface CardDeal {
  id: string;
  cardName: string;
  account: string | null;
  agent: string;
  manager: string;
  office: string;
  product: string;
  sector: string | null;
  stage: Stage;
  listPrice: number;
  ageDays: number | null;
  chance: number;
  expectedValue: number;
  momento: Momento | null;
  valueTier: ValueTier;
  grade: Grade | null;
  rank: number | null;
  timeTag: TimeTag;
  timeText: string;
  actionTag: ActionTag | null;
  hygiene: { semConta: boolean };
  reasons: string[];
}
