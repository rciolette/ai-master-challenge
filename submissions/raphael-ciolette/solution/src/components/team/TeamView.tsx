"use client";
import { useMemo, useState } from "react";
import { GRADE_META } from "@/components/design/meta";
import { useApp } from "@/components/app/AppProvider";
import { GRADE_LIST, OFFICES, fmtDays, fmtInt, fmtPct, fmtUSD, fmtUSDk, groupBy, summarize, type Summary } from "@/components/panels/metrics";
import { Bars, Kpi, PageHeader, Panel } from "@/components/panels/ui";
import { PageHelp } from "@/components/app/PageHelp";
import p from "@/components/panels/panels.module.css";
import { INSIGHTS } from "@/content/insights";
import { execByGroup, execByProduct } from "@/components/panels/exec";
import { seed } from "@/lib";
import s from "./team.module.css";

type Row = { name: string; sub?: string; sum: Summary };
type SortKey = "open" | "expected" | "A" | "vencidos" | "won" | "winRate" | "cycleAvg" | "semConta";

export function TeamView() {
  const { user, deals } = useApp();
  const [office, setOffice] = useState("");
  const [sort, setSort] = useState<SortKey>("expected");

  const isDirector = user?.role === "director";
  const scoped = useMemo(() => (office ? deals.filter((d) => d.office === office) : deals), [deals, office]);
  const total = useMemo(() => summarize(scoped), [scoped]);

  const sellers: Row[] = useMemo(() => {
    const by = groupBy(scoped, (d) => d.agent);
    const names = seed.team.filter((t) => (isDirector ? !office || t.office === office : t.manager === user?.name)).map((t) => t);
    return names.map((t) => ({ name: t.agent, sub: isDirector ? `${t.office} · ${t.manager}` : undefined, sum: summarize(by.get(t.agent) ?? []) }));
  }, [scoped, isDirector, office, user]);

  const offices: Row[] = useMemo(() => {
    const by = groupBy(deals, (d) => d.office);
    return OFFICES.map((o) => ({ name: o, sum: summarize(by.get(o) ?? []) }));
  }, [deals]);
  const managers: Row[] = useMemo(() => {
    const by = groupBy(scoped, (d) => d.manager);
    return [...by].map(([m, list]) => ({ name: m, sub: list[0].office, sum: summarize(list) })).sort((a, b) => a.name.localeCompare(b.name));
  }, [scoped]);

  if (!user) return null;
  if (user.role === "seller")
    return (
      <>
        <PageHeader title="Painel do time" />
        <p className={p.empty}>Disponível para managers e diretoria. Use “Trocar perfil” na barra lateral e entre como manager ou diretoria.</p>
      </>
    );

  const groups = isDirector ? (office ? managers : offices) : sellers;
  const groupLabel = isDirector ? (office ? "manager" : "escritório") : "vendedor";
  const insights = INSIGHTS.filter((i) => (isDirector ? i.scope === "diretoria" || i.scope === "time" : i.scope === "time" && (!i.manager || i.manager === user.name)));

  const sortVal = (r: Row): number => {
    const v = sort === "A" ? r.sum.byGrade.A : sort === "expected" ? r.sum.expectedEng : r.sum[sort];
    return v === null ? -1 : (v as number);
  };
  const tableRows = [...sellers].sort((a, b) => sortVal(b) - sortVal(a));
  const reached = scoped.filter((d) => d.engageDate || d.stage === "Won").length;
  const funnel = [
    { label: "Criados", value: scoped.length },
    { label: "Engajados", value: reached },
    { label: "Ganhos", value: total.won },
  ];

  return (
    <>
      <PageHeader
        title={isDirector ? "Painel da diretoria" : `Painel do time · ${user.name}`}
        subtitle={
          isDirector
            ? "Comparativo dos escritórios, managers e vendedores. Dados do dataset até 31/12/2017."
            : `Seu time: ${sellers.length} vendedores · escritório ${user.office}. Win rate e ciclo usam os deals fechados.`
        }
        help={<PageHelp page="time" />}
      />

      <div className={p.kpis}>
        <Kpi label="Carteira aberta" value={fmtInt(total.open)} hint={`${fmtInt(total.engaging)} em negociação · ${fmtInt(total.prospecting)} em prospecção`} />
        <Kpi label="Esperado em negociação (90 dias)" value={fmtUSDk(total.expectedEng)} hint="chance medida no histórico" />
        <Kpi label="Esperado em prospecção (premissa 41%)" value={fmtUSDk(total.expectedProsp)} hint="chance estimada, não medida" />
        <Kpi label="Ganhos" value={fmtInt(total.won)} hint={`${fmtUSDk(total.wonValue)} fechados`} />
        <Kpi label="Win rate" value={fmtPct(total.winRate)} hint={`${fmtInt(total.won)} ganhos / ${fmtInt(total.won + total.lost)} fechados · ciclo ${fmtDays(total.cycleAvg)}`} />
        <Kpi label="Vencidos" value={fmtInt(total.vencidos)} hint={`${fmtPct(total.open ? total.vencidos / total.open : null)} da carteira aberta`} />
      </div>
      {isDirector && (
        <div className={s.filterBar}>
          <label className={s.office}>
            <span>Região</span>
            <select value={office} onChange={(e) => setOffice(e.target.value)}>
              <option value="">Todas</option>
              {OFFICES.map((o) => (
                <option key={o}>{o}</option>
              ))}
            </select>
          </label>
        </div>
      )}

      <div className={p.grid}>
        <Panel title="Funil" note="Todos os deals do escopo. Engajados = saíram de prospecção.">
          <Bars bars={funnel.map((f) => ({ label: f.label, value: f.value, text: `${fmtInt(f.value)} · ${fmtPct(f.value / Math.max(1, scoped.length))}` }))} />
        </Panel>
        <Panel title={`Faturamento por ${groupLabel}`} note="Vendas fechadas em 2017: faturamento e quantidade.">
          <Bars
            bars={execByGroup(scoped, (d) => (isDirector ? (office ? d.manager : d.office) : d.agent)).map((r) => ({
              label: r.name,
              value: r.revenue,
              text: `${fmtUSDk(r.revenue)} · ${fmtInt(r.won)}`,
            }))}
          />
        </Panel>
        <Panel title="Produtos mais vendidos" note="Quantidade de vendas e faturamento em 2017, no escopo deste painel.">
          <Bars
            bars={[...execByProduct(scoped)]
              .sort((a, b) => b.won - a.won)
              .map((r) => ({ label: r.product, value: r.won, text: `${fmtInt(r.won)} · ${fmtUSDk(r.revenue)}` }))}
          />
        </Panel>
        <Panel title={`Win rate por ${groupLabel}`} note="Ganhos ÷ (ganhos + perdidos).">
          <Bars max={1} bars={sortBy(groups, (r) => r.sum.winRate ?? 0).map((r) => ({ label: r.name, value: r.sum.winRate ?? 0, text: fmtPct(r.sum.winRate) }))} />
        </Panel>
        <Panel title={`Ciclo médio por ${groupLabel}`} note="Dias do engajamento ao ganho.">
          <Bars bars={sortBy(groups, (r) => -(r.sum.cycleAvg ?? 0)).map((r) => ({ label: r.name, value: r.sum.cycleAvg ?? 0, text: fmtDays(r.sum.cycleAvg) }))} />
        </Panel>
        <Panel title={`Esperado em negociação por ${groupLabel}`} note="Receita esperada em 90 dias (chance × preço) só dos deals em negociação. Prospecção, com a premissa de 41%, aparece à parte no texto.">
          <Bars bars={sortBy(groups, (r) => r.sum.expectedEng).map((r) => ({ label: r.name, value: r.sum.expectedEng, text: `${fmtUSDk(r.sum.expectedEng)} · prosp. ${fmtUSDk(r.sum.expectedProsp)}` }))} />
        </Panel>
        <Panel title={`Notas da carteira por ${groupLabel}`} note="Quantidade de deals abertos em cada nota." wide>
          <GradeStack rows={sortBy(groups, (r) => r.sum.open)} />
        </Panel>
      </div>

      <Panel title="Vendedores" note="Clique no cabeçalho para ordenar. Vendedores sem deals aparecem zerados." wide>
        <div className={p.tableWrap}>
          <table className={p.table}>
            <thead>
              <tr>
                <th>Vendedor</th>
                {(
                  [
                    ["open", "Abertos"], ["expected", "Esperado negociação"], ["A", "Nota A"], ["vencidos", "Vencidos"],
                    ["won", "Ganhos"], ["winRate", "Win rate"], ["cycleAvg", "Ciclo"], ["semConta", "Sem conta"],
                  ] as [SortKey, string][]
                ).map(([k, l]) => (
                  <th key={k} className="num" onClick={() => setSort(k)} aria-sort={sort === k ? "descending" : undefined} style={{ textAlign: "right" }}>
                    {l}
                    {sort === k ? " ▾" : ""}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {tableRows.map((r) => (
                <tr key={r.name}>
                  <td>
                    {r.name}
                    {r.sub && <small className={s.sub}> · {r.sub}</small>}
                  </td>
                  <Td>{fmtInt(r.sum.open)}</Td>
                  <Td>{fmtUSD(r.sum.expectedEng)}</Td>
                  <Td>{fmtInt(r.sum.byGrade.A)}</Td>
                  <Td>{fmtInt(r.sum.vencidos)}</Td>
                  <Td>{fmtInt(r.sum.won)}</Td>
                  <Td>{fmtPct(r.sum.winRate)}</Td>
                  <Td>{fmtDays(r.sum.cycleAvg)}</Td>
                  <Td>{fmtInt(r.sum.semConta)}</Td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>

      <div style={{ height: 12 }} />
      <Panel title="Insights da análise" note="Achados sobre perfil de clientes e performance do time." wide>
        {insights.length === 0 ? (
          <p className={p.empty}>Em preparação: a análise de perfil de clientes e performance do time vai aparecer aqui.</p>
        ) : (
          insights.map((i) => (
            <p key={i.id} className={p.insight}>
              <b>{i.title}</b> {i.body}
            </p>
          ))
        )}
      </Panel>
    </>
  );
}

const sortBy = (rows: Row[], key: (r: Row) => number) => [...rows].sort((a, b) => key(b) - key(a));
const Td = ({ children }: { children: React.ReactNode }) => <td style={{ textAlign: "right" }}>{children}</td>;

function GradeStack({ rows }: { rows: Row[] }) {
  const max = Math.max(1, ...rows.map((r) => r.sum.open));
  return (
    <>
      <div className={s.legend}>
        {GRADE_LIST.map((g) => (
          <span key={g}>
            <i style={{ background: GRADE_META[g].cssVar }} /> {g} · {GRADE_META[g].label}
          </span>
        ))}
      </div>
      <ul className={s.stack}>
        {rows.map((r) => (
          <li key={r.name}>
            <span className={s.stackLabel}>{r.name}</span>
            <span className={s.stackTrack} style={{ width: `${(r.sum.open / max) * 100}%` }}>
              {GRADE_LIST.filter((g) => r.sum.byGrade[g] > 0).map((g) => (
                <span
                  key={g}
                  className={s.seg}
                  style={{ flexGrow: r.sum.byGrade[g], background: GRADE_META[g].cssVar }}
                  title={`${r.name} · nota ${g}: ${fmtInt(r.sum.byGrade[g])} deals`}
                />
              ))}
            </span>
            <span className={s.stackText}>{fmtInt(r.sum.open)}</span>
          </li>
        ))}
      </ul>
    </>
  );
}

