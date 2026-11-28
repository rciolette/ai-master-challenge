"use client";
// Relatórios: KPIs, gráficos e indicadores do escopo do perfil, com filtros e exportação.
// Vendedor vê a própria carteira; manager, o time; diretoria, os 3 escritórios (só leitura).
import { useMemo } from "react";
import { Icon, type IconName } from "@/components/app/icons";
import { PageHelp } from "@/components/app/PageHelp";
import { ACTION_META, GRADE_META } from "@/components/design/meta";
import { Bars, Kpi, PageHeader, Panel } from "@/components/panels/ui";
import p from "@/components/panels/panels.module.css";
import { GRADE_LIST, daysBetween, fmtDays, fmtInt, fmtPct, fmtUSDk, groupBy, isOpenDeal } from "@/components/panels/metrics";
import { DIFFICULTIES, type ActionTag, type DealView } from "@/lib";
import { useApp } from "@/components/app/AppProvider";
import { reportBaseOf } from "./scope";
import { ExportButton, ScopeFilterBar, cycleDays, downloadCsv, inPeriod, monthLabel, useScopeFilters } from "./shared";
import s from "./reports.module.css";

const avg = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);
const sum = (ds: DealView[], f: (d: DealView) => number) => ds.reduce((a, d) => a + f(d), 0);
const STAGE_PT = { Prospecting: "Prospecção", Engaging: "Em negociação", Won: "Ganho", Lost: "Perdido" } as const;

export function ReportsView() {
  const { user, f, set, reset, scoped, period, managers, agents } = useScopeFilters();
  const { today } = useApp();

  const r = useMemo(() => {
    const open = scoped.filter(isOpenDeal);
    const closed = scoped.filter((d) => (d.stage === "Won" || d.stage === "Lost") && inPeriod(d.closeDate, period));
    const won = closed.filter((d) => d.stage === "Won");
    const lost = closed.filter((d) => d.stage === "Lost");
    const last90 = scoped.filter((d) => d.stage === "Won" && d.closeDate && daysBetween(d.closeDate, today) <= 90);
    const overdue = open.filter((d) => d.momento === "vencido");
    const byProduct = [...groupBy(closed, (d) => d.product)]
      .map(([prod, ds]) => {
        const w = ds.filter((d) => d.stage === "Won").length;
        return { prod, n: ds.length, w, rate: ds.length ? w / ds.length : 0 };
      })
      .sort((a, b) => b.rate - a.rate);
    const byAction = new Map<ActionTag, number>();
    for (const d of open) if (d.actionTag) byAction.set(d.actionTag, (byAction.get(d.actionTag) ?? 0) + 1);
    const byGrade = GRADE_LIST.map((g) => ({ g, n: open.filter((d) => d.grade === g).length }));
    const reasons = [...groupBy(lost.filter((d) => d.lostReason), (d) => d.lostReason!)].map(([k, ds]) => ({ k, n: ds.length })).sort((a, b) => b.n - a.n);
    const diffs = DIFFICULTIES.map((x) => ({ ...x, n: won.filter((d) => d.difficulty === x.id).length }));
    const byGroup = [...groupBy(scoped, (d) => (user?.role === "director" ? (f.office ? d.manager : d.office) : d.agent))]
      .map(([name, ds]) => {
        const o = ds.filter(isOpenDeal);
        const c = ds.filter((d) => (d.stage === "Won" || d.stage === "Lost") && inPeriod(d.closeDate, period));
        const w = c.filter((d) => d.stage === "Won");
        return {
          name,
          open: o.length,
          expected: sum(o, (d) => d.expectedValue),
          expectedEng: sum(o.filter((d) => d.stage === "Engaging"), (d) => d.expectedValue),
          expectedProsp: sum(o.filter((d) => d.stage === "Prospecting"), (d) => d.expectedValue),
          wonValue: sum(w, (d) => d.closeValue ?? 0),
          rate: c.length ? w.length / c.length : null,
          overdue: o.filter((d) => d.momento === "vencido").length,
        };
      })
      .sort((a, b) => b.expected - a.expected);
    return {
      open,
      won,
      lost,
      closed,
      openList: sum(open, (d) => d.listPrice),
      expected: sum(open, (d) => d.expectedValue),
      expectedEng: sum(open.filter((d) => d.stage === "Engaging"), (d) => d.expectedValue),
      expectedProsp: sum(open.filter((d) => d.stage === "Prospecting"), (d) => d.expectedValue),
      realized: sum(won, (d) => d.closeValue ?? 0),
      realized90: sum(last90, (d) => d.closeValue ?? 0),
      won90: last90.length,
      winRate: closed.length ? won.length / closed.length : null,
      cycleWon: avg(won.map(cycleDays).filter((x): x is number => x !== null)),
      cycleLost: avg(lost.map(cycleDays).filter((x): x is number => x !== null)),
      overdue,
      overdueList: sum(overdue, (d) => d.listPrice),
      semConta: open.filter((d) => d.hygiene.semConta).length,
      prospecting: open.filter((d) => d.stage === "Prospecting").length,
      byMonth: [...groupBy(won, (d) => (d.closeDate ?? "").slice(0, 7))].sort(([a], [b]) => a.localeCompare(b)),
      byProduct,
      byAction,
      byGrade,
      reasons,
      diffs,
      byGroup,
      funnel: [
        { label: "Criados", value: scoped.length },
        { label: "Engajados", value: scoped.filter((d) => d.engageDate || d.stage === "Won").length },
        { label: "Ganhos", value: scoped.filter((d) => d.stage === "Won").length },
      ],
    };
  }, [scoped, period, user, f.office, today]);

  if (!user) return null;
  const groupLabel = user.role === "director" ? (f.office ? "Manager" : "Escritório") : "Vendedor";
  const best = r.byProduct.filter((x) => x.n >= 20)[0];

  const indicators: { icon: IconName; text: React.ReactNode }[] = [
    {
      icon: "bell",
      text: (
        <>
          <b>{fmtInt(r.overdue.length)} deals ({fmtPct(r.open.length ? r.overdue.length / r.open.length : null)} da carteira)</b> passaram de 138 dias: {fmtUSDk(r.overdueList)} em tabela
          que o histórico diz que não fecham. Ação: reativar os de valor alto e encerrar o resto.
        </>
      ),
    },
    {
      icon: "chart",
      text: (
        <>
          Ganhos levam <b>{fmtDays(r.cycleWon)}</b> em média; perdas, <b>{fmtDays(r.cycleLost)}</b>. Deal parado além do ciclo dos ganhos merece decisão.
        </>
      ),
    },
    {
      icon: "sales",
      text: best ? (
        <>
          Maior win rate no período: <b>{best.prod}</b> ({fmtPct(best.rate)} em {fmtInt(best.n)} fechados). Diferenças pequenas entre produtos podem ser ruído.
        </>
      ) : (
        <>Poucos fechamentos no período para comparar produtos.</>
      ),
    },
    {
      icon: "users",
      text: (
        <>
          <b>{fmtInt(r.semConta)} deals abertos sem conta</b> no CRM ({fmtPct(r.open.length ? r.semConta / r.open.length : null)}): sem conta não há histórico do cliente nem cross-sell.
        </>
      ),
    },
    {
      icon: "calendar",
      text: (
        <>
          Esperado em negociação para os próximos 90 dias: <b>{fmtUSDk(r.expectedEng)}</b>, contra <b>{fmtUSDk(r.realized90)}</b> realizados nos últimos 90.
          {r.prospecting > 0 && (
            <>
              {" "}
              À parte, {fmtInt(r.prospecting)} deals em prospecção somam <b>{fmtUSDk(r.expectedProsp)}</b> com a premissa de 41% (chance estimada, não medida).
            </>
          )}
        </>
      ),
    },
  ];

  const exportCsv = () =>
    downloadCsv(`relatorio-${period.id}.csv`, [
      ["Deal", "Etapa", "Nota", "Ação", "Prioridade", "Conta", "Setor", "Produto", "Preço de tabela (US$)", "Valor esperado 90d (US$)", "Valor fechado (US$)", "Engajamento", "Fechamento", "Idade (dias)", "Vendedor", "Manager", "Escritório", "Objeção", "Dificuldade"],
      ...reportBaseOf(scoped, period).map((d) => [
        d.id,
        STAGE_PT[d.stage],
        d.grade ?? "",
        d.actionTag ? ACTION_META[d.actionTag].label : "",
        d.rank ?? "",
        d.account ?? "",
        d.sector ?? "",
        d.product,
        d.listPrice,
        Math.round(d.expectedValue),
        d.closeValue ?? "",
        d.engageDate ?? "",
        d.closeDate ?? "",
        d.ageDays === null ? "" : Math.round(d.ageDays),
        d.agent,
        d.manager,
        d.office,
        d.lostReason ?? "",
        DIFFICULTIES.find((x) => x.id === d.difficulty)?.label ?? "",
      ]),
    ]);

  const totalOpen = Math.max(1, r.open.length);

  return (
    <>
      <PageHeader
        title="Relatórios"
        subtitle={
          user.role === "seller"
            ? "Indicadores da sua carteira e dos seus fechamentos."
            : user.role === "manager"
              ? "Indicadores do seu time, por vendedor."
              : "Indicadores dos 3 escritórios (somente leitura)."
        }
        help={<PageHelp page="relatorios" />}
      />

      <div className={p.kpis}>
        <Kpi label="Carteira aberta" value={fmtInt(r.open.length)} hint={`${fmtUSDk(r.openList)} em tabela`} />
        <Kpi label="Esperado em negociação (90 dias)" value={fmtUSDk(r.expectedEng)} hint={`${fmtInt(r.open.length - r.prospecting)} deals · chance medida no histórico`} />
        <Kpi label="Esperado em prospecção (premissa 41%)" value={fmtUSDk(r.expectedProsp)} hint={`${fmtInt(r.prospecting)} deals · chance estimada, não medida`} />
        <Kpi label={`Realizado · ${period.label}`} value={fmtUSDk(r.realized)} hint={`${fmtInt(r.won.length)} vendas`} />
        <Kpi label="Win rate no período" value={fmtPct(r.winRate)} hint={`${fmtInt(r.won.length)} ganhos / ${fmtInt(r.closed.length)} fechados · ciclo ${fmtDays(r.cycleWon)}`} />
        <Kpi label="Reativar ou encerrar" value={fmtPct(r.open.length ? r.overdue.length / r.open.length : null)} hint={`${fmtInt(r.overdue.length)} deals com +138 dias`} />
      </div>

      <ScopeFilterBar user={user} f={f} set={set} reset={reset} managers={managers} agents={agents}>
        <ExportButton onClick={exportCsv} label="Exportar dados (CSV)" />
      </ScopeFilterBar>

      <div className={p.grid}>
        <Panel title="Indicadores" note="Leitura automática dos números deste escopo." wide>
          <ul className={s.indicators}>
            {indicators.map((x, i) => (
              <li key={i}>
                <span className={s.indIcon}>
                  <Icon name={x.icon} size={18} />
                </span>
                <span>{x.text}</span>
              </li>
            ))}
          </ul>
        </Panel>

        <Panel title="Receita realizada por mês" note={`Vendas fechadas · ${period.label}.`}>
          {r.byMonth.length ? (
            <Bars bars={r.byMonth.map(([m, ds]) => ({ label: monthLabel(m), value: sum(ds, (d) => d.closeValue ?? 0), text: `${fmtUSDk(sum(ds, (d) => d.closeValue ?? 0))} · ${fmtInt(ds.length)}` }))} />
          ) : (
            <p className={p.empty}>Sem vendas no período.</p>
          )}
        </Panel>

        <Panel title="Esperado × realizado">
          <div className={s.split}>
            <div className={s.bigStat}>
              <span>Esperado em negociação · próximos 90 dias</span>
              <b>{fmtUSDk(r.expectedEng)}</b>
              <small>
                {fmtInt(r.open.length - r.prospecting)} deals · + {fmtUSDk(r.expectedProsp)} em prospecção (premissa 41%)
              </small>
            </div>
            <div className={s.bigStat}>
              <span>Realizado · últimos 90 dias</span>
              <b>{fmtUSDk(r.realized90)}</b>
              <small>{fmtInt(r.won90)} vendas</small>
            </div>
          </div>
          <p className={p.note} style={{ marginTop: 10 }}>
            O esperado soma chance × valor de cada deal aberto (regra da nota). A prospecção fica à parte porque usa a premissa de 41%: nenhum deal fechado tem histórico de prospecção. Ver “Como o score funciona”.
          </p>
        </Panel>

        <Panel title="Funil" note="Todos os deals do escopo, sem filtro de período.">
          <Bars bars={r.funnel.map((x) => ({ label: x.label, value: x.value, text: `${fmtInt(x.value)} · ${fmtPct(x.value / Math.max(1, r.funnel[0].value))}` }))} />
        </Panel>

        <Panel title="Win rate por produto" note={`Fechados · ${period.label}. Entre parênteses, quantos fecharam.`}>
          <Bars max={1} bars={r.byProduct.map((x) => ({ label: x.prod, value: x.rate, text: `${fmtPct(x.rate)} (${fmtInt(x.n)})` }))} />
        </Panel>

        <Panel title="Carteira por nota">
          <div className={s.stack} role="img" aria-label={r.byGrade.map((x) => `Nota ${x.g}: ${x.n}`).join(", ")}>
            {r.byGrade.map((x) =>
              x.n ? (
                <span key={x.g} style={{ flexGrow: x.n, background: GRADE_META[x.g].cssVar, color: GRADE_META[x.g].onVar }} title={`Nota ${x.g}: ${x.n}`}>
                  {x.n / totalOpen > 0.05 ? x.g : ""}
                </span>
              ) : null,
            )}
          </div>
          <div className={s.legend}>
            {r.byGrade.map((x) => (
              <span key={x.g}>
                <i style={{ background: GRADE_META[x.g].cssVar }} />
                {x.g} · {fmtInt(x.n)}
              </span>
            ))}
          </div>
        </Panel>

        <Panel title="Carteira por ação" note="Quantos deals abertos pedem cada iniciativa.">
          <Bars bars={(Object.keys(ACTION_META) as ActionTag[]).map((a) => ({ label: ACTION_META[a].label, value: r.byAction.get(a) ?? 0, text: fmtInt(r.byAction.get(a) ?? 0) }))} />
        </Panel>

        <Panel title="Objeções de perda" note="Registradas pelo vendedor ao marcar Perdido.">
          {r.reasons.length ? (
            <Bars bars={r.reasons.map((x) => ({ label: x.k, value: x.n, text: fmtInt(x.n) }))} />
          ) : (
            <p className={p.empty}>
              Nenhuma objeção registrada nas {fmtInt(r.lost.length)} perdas do período: o dataset original não tem esse campo. As perdas registradas no app aparecem aqui.
            </p>
          )}
        </Panel>

        <Panel title="Dificuldade dos ganhos" note="Marcada pelo vendedor ao registrar o ganho.">
          {r.diffs.some((x) => x.n) ? (
            <Bars bars={r.diffs.map((x) => ({ label: x.label, value: x.n, text: fmtInt(x.n) }))} />
          ) : (
            <p className={p.empty}>Nenhuma dificuldade registrada ainda: o campo começa a ser preenchido nos ganhos feitos pelo app.</p>
          )}
        </Panel>

        {user.role !== "seller" && (
          <Panel title={`Por ${groupLabel.toLowerCase()}`} note="Carteira aberta e fechamentos do período. Win rate entre pessoas oscila por acaso: leia com a quantidade. *Prospecção usa a premissa de 41%." wide>
            <div className={s.tableWrap}>
              <table className={s.table}>
                <thead>
                  <tr>
                    <th>{groupLabel}</th>
                    <th className={s.num}>Abertos</th>
                    <th className={s.num}>Esperado negociação</th>
                    <th className={s.num}>Esperado prospecção*</th>
                    <th className={s.num}>Realizado</th>
                    <th className={s.num}>Win rate</th>
                    <th className={s.num}>Reativar/encerrar</th>
                  </tr>
                </thead>
                <tbody>
                  {r.byGroup.map((g) => (
                    <tr key={g.name}>
                      <td>{g.name}</td>
                      <td className={s.num}>{fmtInt(g.open)}</td>
                      <td className={s.num}>{fmtUSDk(g.expectedEng)}</td>
                      <td className={s.num}>{fmtUSDk(g.expectedProsp)}</td>
                      <td className={s.num}>{fmtUSDk(g.wonValue)}</td>
                      <td className={s.num}>{fmtPct(g.rate)}</td>
                      <td className={s.num}>{fmtInt(g.overdue)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Panel>
        )}
      </div>
    </>
  );
}
