"use client";
// Vendas: deals ganhos no período, com KPIs de valor, vendas por produto e dados do cliente, do vendedor e do deal.
// Vendedor vê as próprias vendas; manager, as do time; diretoria, todas (só leitura).
import { useEffect, useMemo, useState } from "react";
import { PageHelp } from "@/components/app/PageHelp";
import { Bars, Kpi, PageHeader, Panel } from "@/components/panels/ui";
import p from "@/components/panels/panels.module.css";
import { fmtDays, fmtInt, fmtPct, fmtUSD, fmtUSDk, groupBy } from "@/components/panels/metrics";
import { DealModal } from "@/components/pipeline/DealModal";
import { DIFFICULTIES, seed, type DealView } from "@/lib";
import { ExportButton, ScopeFilterBar, cycleDays, downloadCsv, fmtDateBR, inPeriod, monthLabel, useScopeFilters } from "./shared";
import s from "./reports.module.css";

const PAGE = 50;
const avg = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);
const diffLabel = (d: DealView) => DIFFICULTIES.find((x) => x.id === d.difficulty)?.label ?? "—";

export function SalesView() {
  const { user, f, set, reset, scoped, period, managers, agents } = useScopeFilters();
  const [limit, setLimit] = useState(PAGE);
  const [open, setOpen] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 3500);
    return () => window.clearTimeout(t);
  }, [toast]);

  const sales = useMemo(
    () => scoped.filter((d) => d.stage === "Won" && inPeriod(d.closeDate, period)).sort((a, b) => (b.closeDate ?? "").localeCompare(a.closeDate ?? "")),
    [scoped, period],
  );

  const k = useMemo(() => {
    const revenue = sales.reduce((a, d) => a + (d.closeValue ?? 0), 0);
    const list = sales.reduce((a, d) => a + d.listPrice, 0);
    const byProduct = [...groupBy(sales, (d) => d.product)].map(([prod, ds]) => ({ prod, n: ds.length, rev: ds.reduce((a, d) => a + (d.closeValue ?? 0), 0) }));
    byProduct.sort((a, b) => b.rev - a.rev);
    const byMonth = [...groupBy(sales, (d) => (d.closeDate ?? "").slice(0, 7))].sort(([a], [b]) => a.localeCompare(b));
    const byAccount = [...groupBy(sales.filter((d) => d.account), (d) => d.account!)]
      .map(([acc, ds]) => ({ acc, n: ds.length, rev: ds.reduce((a, d) => a + (d.closeValue ?? 0), 0) }))
      .sort((a, b) => b.rev - a.rev);
    const byAgent = [...groupBy(sales, (d) => d.agent)]
      .map(([agent, ds]) => ({ agent, n: ds.length, rev: ds.reduce((a, d) => a + (d.closeValue ?? 0), 0) }))
      .sort((a, b) => b.rev - a.rev);
    const mostSold = [...byProduct].sort((a, b) => b.n - a.n)[0];
    return {
      n: sales.length,
      revenue,
      ticket: sales.length ? revenue / sales.length : null,
      cycle: avg(sales.map(cycleDays).filter((x): x is number => x !== null)),
      vsList: list ? revenue / list - 1 : null,
      byProduct,
      byMonth,
      byAccount,
      byAgent,
      mostSold,
      accounts: byAccount.length,
    };
  }, [sales]);

  if (!user) return null;
  const team = user.role !== "seller";
  const openDeal = open ? sales.find((d) => d.id === open) : undefined;

  const exportCsv = () =>
    downloadCsv(`vendas-${period.id}.csv`, [
      ["Data", "Deal", "Conta", "Setor", "Produto", "Valor fechado (US$)", "Preço de tabela (US$)", "Vendedor", "Manager", "Escritório", "Ciclo (dias)", "Dificuldade"],
      ...sales.map((d) => [d.closeDate, d.id, d.account ?? "", d.sector ?? "", d.product, d.closeValue, d.listPrice, d.agent, d.manager, d.office, cycleDays(d), diffLabel(d) === "—" ? "" : diffLabel(d)]),
    ]);

  return (
    <>
      <PageHeader
        title="Vendas"
        subtitle={
          user.role === "seller"
            ? "Suas vendas fechadas: valores, produtos e clientes."
            : user.role === "manager"
              ? "Vendas fechadas do seu time."
              : "Vendas fechadas dos 3 escritórios (somente leitura)."
        }
        help={<PageHelp page="vendas" />}
      />

      <div className={p.kpis}>
        <Kpi label={`Vendas · ${period.label}`} value={fmtInt(k.n)} hint={`${fmtInt(k.accounts)} clientes diferentes`} />
        <Kpi label="Receita fechada" value={fmtUSDk(k.revenue)} hint={k.vsList === null ? "—" : `${k.vsList >= 0 ? "+" : ""}${fmtPct(k.vsList)} vs preço de tabela`} />
        <Kpi label="Ticket médio" value={k.ticket === null ? "—" : fmtUSD(k.ticket)} hint="receita ÷ vendas" />
        <Kpi label="Ciclo médio" value={fmtDays(k.cycle)} hint="do engajamento ao fechamento" />
        <Kpi label="Mais vendido" value={k.mostSold?.prod ?? "—"} hint={k.mostSold ? `${fmtInt(k.mostSold.n)} vendas · ${fmtUSDk(k.mostSold.rev)}` : "sem vendas no período"} />
      </div>

      <ScopeFilterBar user={user} f={f} set={set} reset={reset} managers={managers} agents={agents} search="Conta, vendedor ou id">
        <ExportButton onClick={exportCsv} />
      </ScopeFilterBar>

      <div className={p.grid}>
        <Panel title="Vendas por produto" note="Quantidade e receita no período. Ordem: receita.">
          <Bars bars={k.byProduct.map((x) => ({ label: x.prod, value: x.rev, text: `${fmtInt(x.n)} · ${fmtUSDk(x.rev)}` }))} />
        </Panel>
        <Panel title="Receita por mês">
          <Bars bars={k.byMonth.map(([m, ds]) => ({ label: monthLabel(m), value: ds.reduce((a, d) => a + (d.closeValue ?? 0), 0), text: `${fmtUSDk(ds.reduce((a, d) => a + (d.closeValue ?? 0), 0))} · ${fmtInt(ds.length)}` }))} />
        </Panel>
        <Panel title="Principais clientes" note="Receita fechada no período (deals sem conta ficam de fora).">
          <Bars bars={k.byAccount.slice(0, 8).map((x) => ({ label: x.acc, value: x.rev, text: `${fmtUSDk(x.rev)} · ${fmtInt(x.n)}` }))} />
        </Panel>
        {team && (
          <Panel title="Vendas por vendedor" note="Receita e quantidade. Volume varia com o tamanho da carteira: use para contexto, não ranking.">
            <Bars bars={k.byAgent.slice(0, 12).map((x) => ({ label: x.agent, value: x.rev, text: `${fmtUSDk(x.rev)} · ${fmtInt(x.n)}` }))} />
          </Panel>
        )}
      </div>

      <Panel title={`Vendas do período (${fmtInt(sales.length)})`} note="Clique numa venda para ver a ficha completa do deal, do cliente e do vendedor." wide>
        {sales.length === 0 ? (
          <p className={p.empty}>Nenhuma venda com esses filtros.</p>
        ) : (
          <>
            <div className={s.tableWrap}>
              <table className={s.table}>
                <thead>
                  <tr>
                    <th>Data</th>
                    <th>Cliente</th>
                    <th>Produto</th>
                    <th className={s.num}>Valor fechado</th>
                    <th className={s.num}>vs tabela</th>
                    <th>Vendedor</th>
                    <th className={s.num}>Ciclo</th>
                    <th>Dificuldade</th>
                  </tr>
                </thead>
                <tbody>
                  {sales.slice(0, limit).map((d) => {
                    const acc = d.account ? seed.accounts.find((a) => a.account === d.account) : undefined;
                    const diff = d.listPrice ? (d.closeValue ?? 0) / d.listPrice - 1 : 0;
                    return (
                      <tr key={d.id} onClick={() => setOpen(d.id)}>
                        <td>{fmtDateBR(d.closeDate)}</td>
                        <td>
                          <button type="button" className={s.rowBtn} onClick={() => setOpen(d.id)}>
                            {d.account ?? "Conta não informada"}
                          </button>
                          <span className={s.sub}>{acc ? `${acc.sector} · ${acc.officeLocation} · ${fmtInt(acc.employees)} func.` : `#${d.id}`}</span>
                        </td>
                        <td>{d.product}</td>
                        <td className={s.num}>{fmtUSD(d.closeValue ?? 0)}</td>
                        <td className={`${s.num} ${diff > 0.005 ? s.up : diff < -0.005 ? s.down : ""}`}>{diff > 0 ? "+" : ""}{fmtPct(diff)}</td>
                        <td>
                          {d.agent}
                          {team && <span className={s.sub}>{d.manager} · {d.office}</span>}
                        </td>
                        <td className={s.num}>{fmtDays(cycleDays(d))}</td>
                        <td>{diffLabel(d)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            {sales.length > limit && (
              <button type="button" className={s.more} onClick={() => setLimit(limit + PAGE)}>
                Mostrar mais ({fmtInt(sales.length - limit)} restantes)
              </button>
            )}
          </>
        )}
      </Panel>

      {openDeal && (
        <DealModal deal={openDeal} targets={[]} onMove={() => {}} onClose={() => setOpen(null)} onSaved={(t) => setToast(t)} onError={(t) => setToast(t)} />
      )}
      {toast && (
        <div role="status" className={p.empty} style={{ position: "fixed", bottom: 20, left: "50%", transform: "translateX(-50%)", background: "var(--ds-surface)", zIndex: 60 }}>
          {toast}
        </div>
      )}
    </>
  );
}
