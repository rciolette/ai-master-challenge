// Página de preview do design system: tokens, tags e o card do deal
// com dados reais de src/data/leads.json (gerado por scoring/score.py).
import type { Metadata } from "next";
import leadsFile from "@/data/leads.json";
import { DealCard } from "@/components/card/DealCard";
import { fromLead, type LeadJson } from "@/components/card/from-lead";
import { ACTION_META, GRADES, GRADE_META, TIME_META, contrast } from "@/components/design/meta";
import type { ActionTag as ActionKey, CardDeal, TimeTag as TimeKey } from "@/components/design/types";
import { ActionTag, GradeBadge, HygieneTag, TimeTag } from "@/components/tags";
import s from "./preview.module.css";

export const metadata: Metadata = { title: "Design system · Lead Scorer" };

const deals: CardDeal[] = (leadsFile.leads as LeadJson[]).map(fromLead).sort((a, b) => (a.rank ?? 0) - (b.rank ?? 0));

// 1 deal real (o de melhor prioridade) para cada combinação prazo × ação.
const samples: CardDeal[] = [];
const seen = new Set<string>();
for (const d of deals) {
  const k = `${d.timeTag}|${d.actionTag}`;
  if (!seen.has(k)) {
    seen.add(k);
    samples.push(d);
  }
}
const count = <K extends string>(key: (d: CardDeal) => K | null) => {
  const c: Partial<Record<K, number>> = {};
  for (const d of deals) {
    const k = key(d);
    if (k) c[k] = (c[k] ?? 0) + 1;
  }
  return c;
};
const byGrade = count((d) => d.grade);
const byTime = count((d) => d.timeTag);
const byAction = count((d) => d.actionTag);
const semConta = deals.filter((d) => d.hygiene.semConta).length;
const nf = new Intl.NumberFormat("pt-BR");

const TIME_EXAMPLE: Record<TimeKey, string> = {
  em_dia: "Em dia · 57d",
  atencao: "Atenção · janela em 11d",
  janela: "Janela · faltam 18d",
  vencido: "Vencido · +239d",
  prospeccao: "Prospecção · sem data",
  ganho: "Ganho em 12/out · ciclo 48d",
  perdido: "Perdido em 03/set",
};

export default function PreviewPage() {
  const expandedSamples = [samples[0], samples.find((d) => d.timeTag === "vencido")!, samples.find((d) => d.grade === "E")!];
  return (
    <main className={s.page}>
      <header className={s.header}>
        <h1>Design system · cards do Lead Scorer</h1>
        <p>
          {nf.format(deals.length)} deals abertos reais (leads.json). Clique em um card para expandir. Hoje do app = 2017-12-31.
        </p>
      </header>

      <section className={s.section}>
        <h2>Notas A–E</h2>
        <p className={s.note}>Texto branco sobre a cor da nota; WCAG AA pede contraste ≥ 4,5.</p>
        <div className={s.swatches}>
          {GRADES.map((g) => (
            <div key={g} className={s.swatch}>
              <GradeBadge grade={g} size="lg" />
              <div>
                <b>{GRADE_META[g].label}</b>
                <div className={s.muted}>
                  {GRADE_META[g].hex} · contraste {contrast(GRADE_META[g].hex, "#FFFFFF").toFixed(2).replace(".", ",")} ·{" "}
                  {nf.format(byGrade[g] ?? 0)} deals
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className={s.section}>
        <h2>Tags de prazo</h2>
        <div className={s.row}>
          {(Object.keys(TIME_META) as TimeKey[]).map((t) => (
            <div key={t} className={s.tagCell}>
              <TimeTag tag={t} text={TIME_EXAMPLE[t]} />
              <span className={s.muted}>
                {t} · {byTime[t] ? `${nf.format(byTime[t]!)} deals` : "fechados"} · contraste{" "}
                {contrast(TIME_META[t].fg, TIME_META[t].bg).toFixed(1).replace(".", ",")}
              </span>
            </div>
          ))}
        </div>
      </section>

      <section className={s.section}>
        <h2>Tags de ação e higiene</h2>
        <div className={s.row}>
          {(Object.keys(ACTION_META) as ActionKey[]).map((a) => (
            <div key={a} className={s.tagCell}>
              <ActionTag action={a} />
              <span className={s.muted}>
                {ACTION_META[a].rule} · {nf.format(byAction[a] ?? 0)}
              </span>
            </div>
          ))}
          <div className={s.tagCell}>
            <HygieneTag />
            <span className={s.muted}>{nf.format(semConta)} deals sem conta</span>
          </div>
        </div>
      </section>

      <section className={s.section}>
        <h2>Card compacto · {samples.length} combinações reais de prazo × ação</h2>
        <p className={s.note}>Visão manager/diretoria (mostra o escritório). Borda esquerda = cor da nota.</p>
        <div className={s.grid}>
          {samples.map((d) => (
            <DealCard key={d.id} deal={d} showOffice />
          ))}
        </div>
      </section>

      <section className={s.section}>
        <h2>Card expandido</h2>
        <p className={s.note}>Visão vendedor (sem escritório). Mostra nota, regra da ação, números e os motivos do score.</p>
        <div className={s.grid}>
          {expandedSamples.map((d) => (
            <DealCard key={d.id} deal={d} defaultExpanded />
          ))}
        </div>
      </section>
    </main>
  );
}
