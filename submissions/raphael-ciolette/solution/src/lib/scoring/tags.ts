// Tags do card (app-spec/04-tags-dos-cards.md) e "por que essa nota" (reasons do score.py).
import { roundHalfEven } from "./m1";
import type { ActionTag, Deal, Momento, ScoringConfig, TimeTag, ValueTier } from "../types";

const MESES = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
const dataCurta = (iso: string) => `${Number(iso.slice(8, 10))}/${MESES[Number(iso.slice(5, 7)) - 1]}`;

export const SEM_CONTA = "Conta não informada";

export function cardName(d: Pick<Deal, "account">): string {
  return d.account ?? SEM_CONTA;
}

export function timeTag(
  d: Pick<Deal, "stage" | "closeDate">,
  age: number | null,
  cfg: ScoringConfig,
): { tag: TimeTag; text: string } {
  if (d.stage === "Won" || d.stage === "Lost") {
    const tag: TimeTag = d.stage === "Won" ? "ganho" : "perdido";
    const base = `${d.stage === "Won" ? "Ganho" : "Perdido"}${d.closeDate ? ` em ${dataCurta(d.closeDate)}` : ""}`;
    return { tag, text: age === null ? base : `${base} · ciclo ${age}d` };
  }
  if (d.stage === "Prospecting" || age === null) return { tag: "prospeccao", text: "Prospecção · sem data" };
  if (age <= 90) return { tag: "em_dia", text: `Em dia · ${age}d` };
  if (age < cfg.janelaFrom) return { tag: "atencao", text: `Atenção · janela em ${cfg.janelaFrom - age}d` };
  if (age <= cfg.maxCycle) return { tag: "janela", text: `Janela · faltam ${cfg.maxCycle - age}d` };
  return { tag: "vencido", text: `Vencido · +${age - cfg.maxCycle}d` };
}

export function actionTag(m: Momento | null, v: ValueTier): ActionTag | null {
  switch (m) {
    case "no_ciclo":
      return v === "alto" ? "fechar" : v === "medio" ? "follow_up" : "cadencia";
    case "janela":
      return "decidir";
    case "vencido":
      return v === "alto" ? "reativar" : "revisar";
    case "prospecting":
      return v === "baixo" ? "engajar_lote" : "engajar";
    default:
      return null;
  }
}

/** Taxa histórica vendedor × produto nos deals fechados (contexto, não pesa no score). */
export type AgentProductContext = Map<string, { won: number; n: number }>;

export function buildContext(deals: Pick<Deal, "agent" | "product" | "stage">[]): AgentProductContext {
  const ctx: AgentProductContext = new Map();
  for (const d of deals) {
    if (d.stage !== "Won" && d.stage !== "Lost") continue;
    const k = `${d.agent}|${d.product}`;
    const c = ctx.get(k) ?? { won: 0, n: 0 };
    c.n++;
    if (d.stage === "Won") c.won++;
    ctx.set(k, c);
  }
  return ctx;
}

// half-even como o format `:.0%` do Python (10/16 = 62,5% -> "62%")
const pct = (x: number) => `${roundHalfEven(x * 100)}%`;
// milhar com ponto (pt-BR), igual ao score.py; sem depender do ICU do runtime
const usd = (x: number) => x.toLocaleString("en-US", { maximumFractionDigits: 0 }).replace(/,/g, ".");

export function reasons(
  d: Pick<Deal, "stage" | "agent" | "product" | "account">,
  age: number | null,
  chance: number,
  listPrice: number,
  ctx: AgentProductContext,
  cfg: ScoringConfig,
): string[] {
  const out: string[] = [];
  if (d.stage === "Won" || d.stage === "Lost") return out;
  if (d.stage === "Prospecting" || age === null) {
    out.push(`Em prospecção, sem data de engajamento: chance estimada como deal novo (${pct(chance)}).`);
  } else if (age > cfg.maxCycle) {
    out.push(`Aberto há ${age} dias. Nenhum deal foi ganho depois de ${cfg.maxCycle} dias.`);
  } else {
    out.push(`Aberto há ${age} dias: deals com essa idade fecharam ganhos em 90 dias ${pct(chance)} das vezes.`);
  }
  out.push(`Valor esperado US$ ${usd(listPrice)} (${d.product}, preço de tabela).`);
  const c = ctx.get(`${d.agent}|${d.product}`);
  if (c && c.n >= cfg.contextMinDeals) {
    out.push(
      `Contexto: ${d.agent.split(" ")[0]} ganhou ${pct(c.won / c.n)} dos ${c.n} deals de ${d.product} (não pesa no score).`,
    );
  }
  if (!d.account) out.push("Sem conta associada no CRM: completar o cadastro.");
  return out;
}
