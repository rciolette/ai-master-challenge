"use client";
import { useEffect, useMemo, useState } from "react";
import { GRADE_META } from "@/components/design/meta";
import { useApp } from "@/components/app/AppProvider";
import {
  GRADE_LIST,
  fmtInt,
  fmtUSD,
  fmtUSDk,
  isOpenDeal,
  summarize,
} from "@/components/panels/metrics";
import { Kpi, PageHeader } from "@/components/panels/ui";
import { PageHelp } from "@/components/app/PageHelp";
import { AlertsPanel } from "@/components/settings/AlertsPanel";
import p from "@/components/panels/panels.module.css";
import { INSIGHTS } from "@/content/insights";
import type { Grade } from "@/lib";
import { DealModal } from "@/components/pipeline/DealModal";
import { useDealMoves } from "@/components/pipeline/moves";
import { DealRow } from "./DealRow";
import { ExecOverview } from "./ExecOverview";
import x from "./exec.module.css";
import s from "./home.module.css";

const PAGE = 25;

export function HomeView() {
  const { user, deals } = useApp();
  const exec = user?.role === "manager" || user?.role === "director";
  const [only, setOnly] = useState<Grade | null>(null);
  // na visão executiva a fila vem resumida: só a nota A aberta
  const [collapsed, setCollapsed] = useState<Set<Grade>>(
    new Set(exec ? ["B", "C", "D", "E"] : ["D", "E"]),
  );
  const [limit, setLimit] = useState<Record<string, number>>({});
  // trocar de perfil (vendedor ↔ manager/diretoria) refaz o padrão dos grupos
  useEffect(() => {
    setCollapsed(new Set(exec ? ["B", "C", "D", "E"] : ["D", "E"]));
  }, [exec]);
  const [openId, setOpenId] = useState<string | null>(null);
  const { requestMove, targetsFor, flash, dialogs } = useDealMoves();

  const open = useMemo(
    () =>
      deals.filter(isOpenDeal).sort((a, b) => (a.rank ?? 0) - (b.rank ?? 0)),
    [deals],
  );
  const sum = useMemo(() => summarize(deals), [deals]);
  if (!user) return null;
  const openDeal = openId ? deals.find((d) => d.id === openId) : undefined;
  const showAgent = user.role !== "seller";
  const insights = INSIGHTS.filter((i) => i.scope === "inicio");
  const firstName =
    user.role === "director" ? "Diretoria" : user.name.split(" ")[0];

  const toggle = (g: Grade) =>
    setCollapsed((c) => {
      const n = new Set(c);
      if (n.has(g)) n.delete(g);
      else n.add(g);
      return n;
    });

  return (
    <>
      <PageHeader
        help={<PageHelp page={exec ? "inicioExec" : "inicio"} actions grades />}
        title={`Olá, ${firstName}`}
        subtitle={
          user.role === "seller"
            ? "Seus deals abertos, na ordem em que vale a pena trabalhar. Comece pela nota A."
            : user.role === "manager"
              ? `Visão do seu time · ${user.office}: performance de cada vendedor, carteira por lead score, produtos e a fila de prioridade.`
              : "Visão da operação inteira: regionais, faturamento, carteira por lead score, produtos e a fila de prioridade (somente leitura)."
        }
      />

      {exec && <ExecOverview />}
      {!exec && (
        <div className={p.kpis}>
          <Kpi
            label="Deals abertos"
            value={fmtInt(sum.open)}
            hint={`${fmtInt(sum.engaging)} em negociação · ${fmtInt(sum.prospecting)} em prospecção`}
          />
          <Kpi label="Esperado em negociação (90 dias)" value={fmtUSDk(sum.expectedEng)} hint={`${fmtInt(sum.engaging)} deals · chance medida no histórico`} />
          <Kpi label="Esperado em prospecção (premissa 41%)" value={fmtUSDk(sum.expectedProsp)} hint={`${fmtInt(sum.prospecting)} deals · chance estimada, não medida`} />
          <Kpi
            label="Fechar agora (A)"
            value={fmtInt(sum.byGrade.A)}
            hint="no ciclo e valor alto"
          />
          <Kpi
            label="Reativar ou encerrar"
            value={fmtInt(sum.vencidos)}
            hint={`${fmtInt(sum.vencidosAlto)} para reativar · ${fmtInt(sum.vencidos - sum.vencidosAlto)} para encerrar`}
          />
          <Kpi
            label="Sem conta"
            value={fmtInt(sum.semConta)}
            hint="completar o cadastro"
          />
        </div>
      )}
      <AlertsPanel />
      {exec && (
        <div className={x.queueHead}>
          <h2>
            Fila de prioridade{" "}
            {user.role === "manager" ? "do time" : "da operação"}
          </h2>
          <p>
            {fmtInt(sum.open)} abertos · {fmtInt(sum.byGrade.A)} para fechar
            agora · {fmtInt(sum.semConta)} sem conta
          </p>
        </div>
      )}

      {open.length === 0 ? (
        <p className={p.empty}>Sem deals abertos atribuídos a este perfil.</p>
      ) : (
        <>
          <div className={s.strip} role="group" aria-label="Filtrar por nota">
            {GRADE_LIST.map((g) => (
              <button
                key={g}
                type="button"
                className={`${s.stripItem} ${only === g ? s.stripOn : ""} ${only && only !== g ? s.stripOff : ""}`}
                style={
                  {
                    "--c": GRADE_META[g].cssVar,
                    "--on-c": GRADE_META[g].onVar,
                    flexGrow: Math.max(sum.byGrade[g], 1),
                  } as React.CSSProperties
                }
                onClick={() => setOnly(only === g ? null : g)}
                aria-pressed={only === g}
                title={`Nota ${g}: ${GRADE_META[g].label}`}
              >
                <b>{g}</b> {fmtInt(sum.byGrade[g])}
              </button>
            ))}
          </div>
          <p className={s.stripHint}>
            {only ? (
              <>
                Mostrando só a nota {only}.{" "}
                <button
                  type="button"
                  className={s.link}
                  onClick={() => setOnly(null)}
                >
                  Mostrar todas
                </button>
              </>
            ) : (
              "Clique numa nota para ver só ela. Clique num deal para abrir a ficha: dados, motivos da nota, mover e editar."
            )}
          </p>

          {GRADE_LIST.filter((g) => !only || only === g).map((g) => {
            const list = open.filter((d) => d.grade === g);
            if (list.length === 0) return null;
            const isCol = collapsed.has(g) && only !== g;
            const n = limit[g] ?? PAGE;
            const ev = list.reduce((a, d) => a + d.expectedValue, 0);
            return (
              <section key={g} className={s.group}>
                <button
                  type="button"
                  className={s.groupHead}
                  onClick={() => toggle(g)}
                  aria-expanded={!isCol}
                  style={
                    {
                      "--c": GRADE_META[g].cssVar,
                      "--on-c": GRADE_META[g].onVar,
                    } as React.CSSProperties
                  }
                >
                  <span className={s.groupBadge}>{g}</span>
                  <b>{GRADE_META[g].label}</b>
                  <span className={s.groupMeta}>
                    {fmtInt(list.length)} deals · {fmtUSD(ev)} esperados
                  </span>
                  <span aria-hidden className={s.chev}>
                    {isCol ? "▸" : "▾"}
                  </span>
                </button>
                {!isCol && (
                  <>
                    <ul className={s.rows}>
                      {list.slice(0, n).map((d) => (
                        <DealRow
                          key={d.id}
                          deal={d}
                          showAgent={showAgent}
                          onOpen={() => setOpenId(d.id)}
                        />
                      ))}
                    </ul>
                    {list.length > n && (
                      <button
                        type="button"
                        className={s.more}
                        onClick={() => setLimit({ ...limit, [g]: n + 50 })}
                      >
                        Mostrar mais {Math.min(50, list.length - n)} de{" "}
                        {fmtInt(list.length - n)} restantes
                      </button>
                    )}
                  </>
                )}
              </section>
            );
          })}
        </>
      )}

      {insights.length > 0 && (
        <section className={p.panel}>
          <h2>Insights</h2>
          {insights.map((i) => (
            <p key={i.id} className={p.insight}>
              <b>{i.title}</b> {i.body}
            </p>
          ))}
        </section>
      )}
      {openDeal && (
        <DealModal
          deal={openDeal}
          targets={targetsFor(openDeal)}
          onMove={(to) => requestMove(openDeal, to)}
          onClose={() => setOpenId(null)}
          onSaved={(t) => flash(true, t)}
          onError={(t) => flash(false, t)}
          pipelineLink
        />
      )}
      {dialogs}
    </>
  );
}
