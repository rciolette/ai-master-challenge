"use client";
// Início executivo: diretoria vê a operação inteira e as regionais; manager vê o time e cada vendedor.
// Escopo vem de useApp().deals (já filtrado por src/lib). Win rate sempre com a amostra; sem ranking de pessoas.
import { useMemo } from "react";
import { useApp } from "@/components/app/AppProvider";
import { GRADE_META } from "@/components/design/meta";
import { execByGrade, execByGroup, execByMonth, execByProduct, execTotals, type GroupRow } from "@/components/panels/exec";
import { fmtDays, fmtInt, fmtPct, fmtUSD, fmtUSDk } from "@/components/panels/metrics";
import { Bars, Kpi, Panel } from "@/components/panels/ui";
import p from "@/components/panels/panels.module.css";
import { GradeBadge } from "@/components/tags";
import s from "./exec.module.css";

const MONTHS = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
const monthLabel = (ym: string) => `${MONTHS[Number(ym.slice(5, 7)) - 1]}/${ym.slice(2, 4)}`;
const rate = (r: { winRate: number | null; closed?: number }) => (r.winRate === null ? "—" : `${fmtPct(r.winRate)}`);

export function ExecOverview() {
  const { user, deals } = useApp();
  const isDirector = user?.role === "director";

  const m = useMemo(
    () => ({
      t: execTotals(deals),
      regions: execByGroup(deals, (d) => d.office),
      managers: execByGroup(deals, (d) => d.manager),
      sellers: execByGroup(deals, (d) => d.agent),
      grades: execByGrade(deals),
      products: execByProduct(deals),
      months: execByMonth(deals),
    }),
    [deals],
  );
  if (!user) return null;
  const { t } = m;
  const topProduct = [...m.products].sort((a, b) => b.won - a.won)[0];
  const maxRev = Math.max(1, ...m.products.map((x) => x.revenue));

  return (
    <>
      <div className={p.kpis}>
        <Kpi label="Oportunidades" value={fmtInt(t.total)} hint={`${fmtInt(t.open)} abertas · ${fmtInt(t.won)} ganhas · ${fmtInt(t.lost)} perdidas`} />
        <Kpi label="Faturamento (2017)" value={fmtUSDk(t.revenue)} hint={`${fmtInt(t.won)} vendas`} />
        <Kpi label="Ticket médio" value={t.ticket === null ? "—" : fmtUSD(t.ticket)} hint={topProduct ? `mais vendido: ${topProduct.product}` : "—"} />
        <Kpi label="Win rate" value={fmtPct(t.winRate)} hint={`${fmtInt(t.won)} ganhos / ${fmtInt(t.won + t.lost)} fechados · ciclo ${fmtDays(t.cycle)}`} />
        <Kpi label="Esperado em negociação (90 dias)" value={fmtUSDk(t.expectedEng)} hint={`${fmtInt(t.open - t.prospecting)} deals · ${fmtInt(t.overdue)} para reativar ou encerrar`} />
        <Kpi label="Esperado em prospecção (premissa 41%)" value={fmtUSDk(t.expectedProsp)} hint={`${fmtInt(t.prospecting)} deals · chance estimada, não medida`} />
      </div>

      {isDirector ? (
        <section className={s.section} aria-labelledby="exec-regions">
          <h2 id="exec-regions" className={s.title}>
            Performance das regionais
          </h2>
          <p className={s.footnote}>*Esperado em prospecção usa a premissa de 41% (chance de um deal novo em negociação), porque nenhum deal fechado tem histórico de prospecção.</p>
          <div className={s.regions}>
            {m.regions.map((r) => (
              <RegionCard key={r.name} r={r} share={t.revenue ? r.revenue / t.revenue : 0} />
            ))}
          </div>
        </section>
      ) : null}

      <div className={p.grid}>
        <Panel
          title={isDirector ? "Por manager" : "Performance por vendedor"}
          note="Faturamento, vendas e carteira de cada um. O win rate vem com a quantidade de fechados: diferenças pequenas entre pessoas são ruído neste dataset. *Prospecção usa a premissa de 41%."
          wide
        >
          <PeopleTable rows={isDirector ? m.managers : m.sellers} label={isDirector ? "Manager" : "Vendedor"} />
        </Panel>

        <Panel title="Carteira por lead score" note="Deals abertos em cada nota: quanto pesam, quanto valem em média e quanto devem render em 90 dias. *Inclui prospecção, com a premissa de 41% (toda a nota E e parte de C e D)." wide>
          <div className={s.tableWrap}>
            <table className={s.table}>
              <thead>
                <tr>
                  <th>Nota</th>
                  <th className={s.num}>Deals</th>
                  <th className={s.num}>% da carteira</th>
                  <th className={s.num}>Valor médio</th>
                  <th className={s.num}>Chance média</th>
                  <th className={s.num}>Esperado 90d*</th>
                </tr>
              </thead>
              <tbody>
                {m.grades.map((g) => (
                  <tr key={g.grade}>
                    <td>
                      <span className={s.gradeCell}>
                        <GradeBadge grade={g.grade} size="sm" /> {GRADE_META[g.grade].label}
                      </span>
                    </td>
                    <td className={s.num}>{fmtInt(g.n)}</td>
                    <td className={s.num}>{fmtPct(g.share)}</td>
                    <td className={s.num}>{g.avgValue === null ? "—" : fmtUSD(g.avgValue)}</td>
                    <td className={s.num}>{g.avgChance === null ? "—" : fmtPct(g.avgChance)}</td>
                    <td className={s.num}>{fmtUSDk(g.expected)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>

        <Panel title="Produtos mais vendidos" note="Ordem: quantidade de vendas em 2017. Win rate com a quantidade de fechados entre parênteses; abertos = carteira de hoje." wide>
          <div className={s.tableWrap}>
            <table className={s.table}>
              <thead>
                <tr>
                  <th>Produto</th>
                  <th className={s.num}>Vendas</th>
                  <th>Faturamento</th>
                  <th className={s.num}>Ticket</th>
                  <th className={s.num}>Win rate</th>
                  <th className={s.num}>Abertos</th>
                </tr>
              </thead>
              <tbody>
                {[...m.products].sort((a, b) => b.won - a.won).map((x) => (
                  <tr key={x.product}>
                    <td>{x.product}</td>
                    <td className={s.num}>{fmtInt(x.won)}</td>
                    <td>
                      <span className={s.inlineBar}>
                        <i style={{ width: `${Math.round((x.revenue / maxRev) * 80)}px` }} />
                        <b>{fmtUSDk(x.revenue)}</b>
                      </span>
                    </td>
                    <td className={s.num}>{x.ticket === null ? "—" : fmtUSD(x.ticket)}</td>
                    <td className={s.num}>
                      {rate(x)} <span className={s.sub}>({fmtInt(x.closed)})</span>
                    </td>
                    <td className={s.num}>{fmtInt(x.open)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>

        <Panel title="Faturamento por mês" note="Vendas fechadas em 2017 (o dataset começa em março).">
          <Bars bars={m.months.map((x) => ({ label: monthLabel(x.month), value: x.revenue, text: `${fmtUSDk(x.revenue)} · ${fmtInt(x.n)}` }))} />
        </Panel>
      </div>
    </>
  );
}

function RegionCard({ r, share }: { r: GroupRow; share: number }) {
  return (
    <article className={s.region}>
      <header>
        <b>{r.name}</b>
        <span className={s.share}>{fmtPct(share)} do faturamento</span>
      </header>
      <div className={s.big}>{fmtUSDk(r.revenue)}</div>
      <dl className={s.stats}>
        <div>
          <dt>Vendas</dt>
          <dd>{fmtInt(r.won)}</dd>
        </div>
        <div>
          <dt>Ticket</dt>
          <dd>{r.ticket === null ? "—" : fmtUSD(r.ticket)}</dd>
        </div>
        <div>
          <dt>Win rate</dt>
          <dd>
            {rate(r)} <span className={s.sub}>({fmtInt(r.closed)})</span>
          </dd>
        </div>
        <div>
          <dt>Ciclo</dt>
          <dd>{fmtDays(r.cycle)}</dd>
        </div>
        <div>
          <dt>Abertos</dt>
          <dd>{fmtInt(r.open)}</dd>
        </div>
        <div>
          <dt>Esperado negociação</dt>
          <dd>{fmtUSDk(r.expectedEng)}</dd>
        </div>
        <div>
          <dt>Esperado prospecção*</dt>
          <dd>{fmtUSDk(r.expectedProsp)}</dd>
        </div>
        <div>
          <dt>Nota A</dt>
          <dd>{fmtInt(r.gradeA)}</dd>
        </div>
        <div>
          <dt>Reativar/encerrar</dt>
          <dd>{fmtInt(r.overdue)}</dd>
        </div>
      </dl>
    </article>
  );
}

function PeopleTable({ rows, label }: { rows: GroupRow[]; label: string }) {
  return (
    <div className={s.tableWrap}>
      <table className={s.table}>
        <thead>
          <tr>
            <th>{label}</th>
            <th className={s.num}>Faturamento</th>
            <th className={s.num}>Vendas</th>
            <th className={s.num}>Ticket</th>
            <th className={s.num}>Win rate</th>
            <th className={s.num}>Ciclo</th>
            <th className={s.num}>Abertos</th>
            <th className={s.num}>Nota A</th>
            <th className={s.num}>Esperado negociação</th>
            <th className={s.num}>Esperado prospecção*</th>
            <th className={s.num}>Reativar/encerrar</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.name}>
              <td>{r.name}</td>
              <td className={s.num}>{fmtUSDk(r.revenue)}</td>
              <td className={s.num}>{fmtInt(r.won)}</td>
              <td className={s.num}>{r.ticket === null ? "—" : fmtUSD(r.ticket)}</td>
              <td className={s.num}>
                {rate(r)} <span className={s.sub}>({fmtInt(r.closed)})</span>
              </td>
              <td className={s.num}>{fmtDays(r.cycle)}</td>
              <td className={s.num}>{fmtInt(r.open)}</td>
              <td className={s.num}>{fmtInt(r.gradeA)}</td>
              <td className={s.num}>{fmtUSDk(r.expectedEng)}</td>
              <td className={s.num}>{fmtUSDk(r.expectedProsp)}</td>
              <td className={s.num}>{fmtInt(r.overdue)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
