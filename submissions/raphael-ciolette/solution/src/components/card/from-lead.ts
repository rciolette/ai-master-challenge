// ADAPTADOR PROVISÓRIO: leads.json (saída do score.py) → CardDeal.
// Replica as regras de scoring/tags.py só para a página de preview.
// Quando src/lib publicar o DealView oficial (regra M1 em TS), o kanban deve
// usar aquele e este arquivo pode ser apagado.
import type { ActionTag, CardDeal, Grade, Momento, Stage, TimeTag, ValueTier } from "../design/types";

export interface LeadJson {
  id: string;
  agent: string;
  manager: string;
  region: string;
  product: string;
  account: string | null;
  sector: string | null;
  stage: string;
  age_days: number | null;
  chance: number;
  value: number;
  expected_value: number;
  priority_rank: number;
  momento: string;
  value_tier: string;
  grade: Grade;
  reasons: string[];
}

const MOMENTO: Record<string, Momento> = {
  "No ciclo": "no_ciclo",
  "Janela fechando": "janela",
  Vencido: "vencido",
  Prospecting: "prospecting",
};
const TIER: Record<string, ValueTier> = { Alto: "alto", Medio: "medio", Baixo: "baixo" };

export const NO_ACCOUNT = "Conta não informada";

export function timeTagOf(stage: string, age: number | null): { tag: TimeTag; text: string } {
  if (stage === "Prospecting" || age === null) return { tag: "prospeccao", text: "Prospecção · sem data" };
  const a = Math.round(age);
  if (a <= 90) return { tag: "em_dia", text: `Em dia · ${a}d` };
  if (a <= 105) return { tag: "atencao", text: `Atenção · janela em ${106 - a}d` };
  if (a <= 138) return { tag: "janela", text: `Janela · faltam ${138 - a}d` };
  return { tag: "vencido", text: `Vencido · +${a - 138}d` };
}

export function actionTagOf(m: Momento, v: ValueTier): ActionTag {
  if (m === "no_ciclo") return ({ alto: "fechar", medio: "follow_up", baixo: "cadencia" } as const)[v];
  if (m === "janela") return "decidir";
  if (m === "vencido") return v === "alto" ? "reativar" : "revisar";
  return v === "baixo" ? "engajar_lote" : "engajar";
}

export function fromLead(l: LeadJson): CardDeal {
  const momento = MOMENTO[l.momento];
  const valueTier = TIER[l.value_tier];
  const t = timeTagOf(l.stage, l.age_days);
  return {
    id: l.id,
    cardName: l.account ?? NO_ACCOUNT,
    account: l.account,
    agent: l.agent,
    manager: l.manager,
    office: l.region,
    product: l.product,
    sector: l.sector,
    stage: l.stage as Stage,
    listPrice: l.value,
    ageDays: l.age_days,
    chance: l.chance,
    expectedValue: l.expected_value,
    momento,
    valueTier,
    grade: l.grade,
    rank: l.priority_rank,
    timeTag: t.tag,
    timeText: t.text,
    actionTag: actionTagOf(momento, valueTier),
    hygiene: { semConta: l.account === null },
    reasons: l.reasons,
  };
}
