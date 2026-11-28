// Métricas descritivas para Início e Painel do time. Puras, só leem DealView.
import type { DealView, Grade, Office } from "@/lib";

export const GRADE_LIST: Grade[] = ["A", "B", "C", "D", "E"];
export const isOpenDeal = (d: DealView) => d.stage === "Prospecting" || d.stage === "Engaging";

export function daysBetween(a: string, b: string) {
  return Math.round((Date.parse(b) - Date.parse(a)) / 86_400_000);
}

export interface Summary {
  open: number;
  expected: number;
  /** receita esperada só dos deals em negociação (medida no histórico) */
  expectedEng: number;
  /** receita esperada da prospecção: usa a premissa de 41% (nenhum fechado tem histórico de prospecção) */
  expectedProsp: number;
  pipelineList: number;
  byGrade: Record<Grade, number>;
  vencidos: number;
  vencidosAlto: number;
  semConta: number;
  prospecting: number;
  engaging: number;
  won: number;
  lost: number;
  wonValue: number;
  winRate: number | null;
  cycleAvg: number | null;
}

export function summarize(deals: DealView[]): Summary {
  const byGrade = { A: 0, B: 0, C: 0, D: 0, E: 0 } as Record<Grade, number>;
  let open = 0, expected = 0, expectedEng = 0, expectedProsp = 0, pipelineList = 0, vencidos = 0, vencidosAlto = 0, semConta = 0;
  let prospecting = 0, engaging = 0, won = 0, lost = 0, wonValue = 0, cycleSum = 0, cycleN = 0;
  for (const d of deals) {
    if (d.stage === "Won") {
      won++;
      wonValue += d.closeValue ?? 0;
      if (d.engageDate && d.closeDate) {
        cycleSum += daysBetween(d.engageDate, d.closeDate);
        cycleN++;
      }
    } else if (d.stage === "Lost") lost++;
    else {
      open++;
      expected += d.expectedValue;
      if (d.stage === "Prospecting") expectedProsp += d.expectedValue;
      else expectedEng += d.expectedValue;
      pipelineList += d.listPrice;
      if (d.grade) byGrade[d.grade]++;
      if (d.stage === "Prospecting") prospecting++;
      else engaging++;
      if (d.momento === "vencido") {
        vencidos++;
        if (d.valueTier === "alto") vencidosAlto++;
      }
      if (d.hygiene.semConta) semConta++;
    }
  }
  return {
    open, expected, expectedEng, expectedProsp, pipelineList, byGrade, vencidos, vencidosAlto, semConta, prospecting, engaging, won, lost, wonValue,
    winRate: won + lost ? won / (won + lost) : null,
    cycleAvg: cycleN ? cycleSum / cycleN : null,
  };
}

export function groupBy<K extends string>(deals: DealView[], key: (d: DealView) => K): Map<K, DealView[]> {
  const m = new Map<K, DealView[]>();
  for (const d of deals) {
    const k = key(d);
    const arr = m.get(k);
    if (arr) arr.push(d);
    else m.set(k, [d]);
  }
  return m;
}

export const OFFICES: Office[] = ["Central", "East", "West"];

const usd = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
const usdK = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "USD", notation: "compact", maximumFractionDigits: 1 });
export const fmtUSD = (v: number) => usd.format(v);
/** Compacto (US$ 1,2 mil, US$ 3,4 mi); abaixo de mil mostra o valor inteiro (US$ 43). */
export const fmtUSDk = (v: number) => (Math.abs(v) < 1000 ? usd.format(v) : usdK.format(v));
export const fmtInt = (v: number) => new Intl.NumberFormat("pt-BR").format(v);
export const fmtPct = (v: number | null) => (v === null ? "—" : `${Math.round(v * 100)}%`);
export const fmtDays = (v: number | null) => (v === null ? "—" : `${Math.round(v)} dias`);
