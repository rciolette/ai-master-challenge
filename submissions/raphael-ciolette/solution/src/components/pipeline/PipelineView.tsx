"use client";
import { useEffect, useMemo, useState } from "react";
import { ACTION_META, GRADE_META } from "@/components/design/meta";
import { useApp } from "@/components/app/AppProvider";
import { GRADE_LIST, OFFICES, fmtInt, fmtPct, fmtUSD, fmtUSDk } from "@/components/panels/metrics";
import { Kpi, PageHeader } from "@/components/panels/ui";
import p from "@/components/panels/panels.module.css";
import { PageHelp } from "@/components/app/PageHelp";
import { Icon } from "@/components/app/icons";
import { canEdit, canReopen, seed, showsTeamFilters, type ActionTag, type Stage } from "@/lib";
import { DealModal } from "./DealModal";
import { PipelineCard } from "./PipelineCard";
import { EMPTY_FILTERS, filterDeals, toColumns, type Filters } from "./filters";
import { STAGES, allowedTargets, useDealMoves } from "./moves";
import s from "./pipeline.module.css";

const ACTIONS = Object.keys(ACTION_META) as ActionTag[];
const PAGE = 40;
const COLLAPSE_KEY = "lead-scorer:pipeline-collapsed:v1";

export function PipelineView() {
  const { user, deals, today } = useApp();
  const [f, setF] = useState<Filters>(EMPTY_FILTERS);
  const [limit, setLimit] = useState<Record<string, number>>({});
  const [dragId, setDragId] = useState<string | null>(null);
  const [over, setOver] = useState<Stage | null>(null);
  const [editing, setEditing] = useState<string | null>(null);
  const { requestMove, targetsFor, flash, dialogs } = useDealMoves();
  // colunas minimizadas (lembradas neste navegador)
  const [collapsed, setCollapsed] = useState<Stage[]>([]);
  useEffect(() => {
    try {
      const v = JSON.parse(window.localStorage.getItem(COLLAPSE_KEY) ?? "[]");
      if (Array.isArray(v)) setCollapsed(v.filter((x): x is Stage => STAGES.some((st) => st.id === x)));
    } catch {
      /* ignora valor inválido */
    }
  }, []);
  const toggleCol = (id: Stage) =>
    setCollapsed((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      try {
        window.localStorage.setItem(COLLAPSE_KEY, JSON.stringify(next));
      } catch {
        /* sem storage */
      }
      return next;
    });

  // Trocar de perfil zera filtros (um vendedor do time anterior deixaria o board vazio).
  const userId = user?.id;
  useEffect(() => {
    setF(EMPTY_FILTERS);
    setLimit({});
    setEditing(null);
  }, [userId]);

  // /pipeline?deal=ID (vindo da ficha no Início) abre a ficha desse deal
  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get("deal");
    if (id) setEditing(id);
  }, []);

  const team = useMemo(() => {
    const visible = new Set(deals.map((d) => d.agent));
    return seed.team.filter((t) => visible.has(t.agent) || (user?.role === "manager" && t.manager === user.name));
  }, [deals, user]);
  const managers = [...new Set(team.filter((t) => !f.office || t.office === f.office).map((t) => t.manager))].sort();
  const agents = team.filter((t) => (!f.office || t.office === f.office) && (!f.manager || t.manager === f.manager)).map((t) => t.agent).sort();

  const filtered = useMemo(() => filterDeals(deals, f), [deals, f]);
  const columns = useMemo(() => toColumns(filtered, f.closedDays, today), [filtered, f.closedDays, today]);

  const kpi = useMemo(() => {
    const open = [...columns.get("Prospecting")!, ...columns.get("Engaging")!];
    const won = columns.get("Won")!;
    const lost = columns.get("Lost")!;
    const eng = columns.get("Engaging")!;
    const prosp = columns.get("Prospecting")!;
    return {
      open: open.length,
      openList: open.reduce((a, d) => a + d.listPrice, 0),
      expected: open.reduce((a, d) => a + d.expectedValue, 0),
      expectedEng: eng.reduce((a, d) => a + d.expectedValue, 0),
      expectedProsp: prosp.reduce((a, d) => a + d.expectedValue, 0),
      prosp: prosp.length,
      prospList: prosp.reduce((a, d) => a + d.listPrice, 0),
      eng: eng.length,
      overdue: eng.filter((d) => d.momento === "vencido").length,
      window: eng.filter((d) => d.momento === "janela").length,
      won: won.length,
      wonValue: won.reduce((a, d) => a + (d.closeValue ?? 0), 0),
      lost: lost.length,
      winRate: won.length + lost.length ? won.length / (won.length + lost.length) : null,
    };
  }, [columns]);
  const periodLabel = f.closedDays ? `(${f.closedDays} dias)` : "(todos)";

  if (!user) return null;
  const teamFilters = showsTeamFilters(user);
  const set = (k: keyof Filters) => (e: React.ChangeEvent<HTMLSelectElement | HTMLInputElement>) =>
    setF({ ...f, [k]: k === "closedDays" ? Number(e.target.value) : e.target.value, ...(k === "office" ? { manager: "", agent: "" } : k === "manager" ? { agent: "" } : {}) });
  const activeFilters = (Object.keys(EMPTY_FILTERS) as (keyof Filters)[]).filter((k) => k !== "closedDays" && f[k]).length;

  const dragDeal = dragId ? deals.find((d) => d.id === dragId) : undefined;
  const editDeal = editing ? deals.find((d) => d.id === editing) : undefined;

  return (
    <>
      <PageHeader
        help={<PageHelp page="pipeline" stages actions grades />}
        title="Pipeline"
        subtitle={
          user.role === "director"
            ? "Somente leitura. Abertos em ordem de prioridade; fechados do mais recente para o mais antigo."
            : "Arraste os cards entre as etapas. Abertos em ordem de prioridade; a nota é recalculada na hora."
        }
      />

      <div className={p.kpis}>
        <Kpi label="Em aberto" value={fmtInt(kpi.open)} hint={`${fmtInt(kpi.eng)} em negociação · ${fmtInt(kpi.prosp)} em prospecção · ${fmtUSDk(kpi.openList)} em tabela`} />
        <Kpi label="Esperado em negociação (90 dias)" value={fmtUSDk(kpi.expectedEng)} hint={`${fmtInt(kpi.window)} para decidir agora · ${fmtInt(kpi.overdue)} para reativar ou encerrar`} />
        <Kpi label="Esperado em prospecção (premissa 41%)" value={fmtUSDk(kpi.expectedProsp)} hint={`${fmtInt(kpi.prosp)} deals · ${fmtUSDk(kpi.prospList)} em tabela`} />
        <Kpi label="Em negociação" value={fmtInt(kpi.eng)} hint={`${fmtInt(kpi.window)} para decidir agora`} />
        <Kpi label={`Ganhos ${periodLabel}`} value={fmtInt(kpi.won)} hint={`${fmtUSDk(kpi.wonValue)} fechados`} />
        <Kpi label={`Perdidos ${periodLabel}`} value={fmtInt(kpi.lost)} hint={`win rate ${fmtPct(kpi.winRate)}`} />
      </div>

      <div className={s.filters}>
        {teamFilters && user.role === "director" && (
          <Sel label="Região" value={f.office} onChange={set("office")} options={OFFICES} />
        )}
        {teamFilters && user.role === "director" && <Sel label="Manager" value={f.manager} onChange={set("manager")} options={managers} />}
        {teamFilters && <Sel label="Vendedor" value={f.agent} onChange={set("agent")} options={agents} />}
        <Sel label="Nota" value={f.grade} onChange={set("grade")} options={GRADE_LIST.map((g) => [g, `${g} · ${GRADE_META[g].label}`])} />
        <Sel label="Ação" value={f.action} onChange={set("action")} options={ACTIONS.map((a) => [a, ACTION_META[a].label])} />
        <Sel label="Produto" value={f.product} onChange={set("product")} options={seed.products.map((p) => p.product)} />
        <label className={s.field}>
          <span>Fechados</span>
          <select value={f.closedDays} onChange={set("closedDays")}>
            <option value={30}>últimos 30 dias</option>
            <option value={90}>últimos 90 dias</option>
            <option value={180}>últimos 180 dias</option>
            <option value={0}>todos</option>
          </select>
        </label>
        <label className={`${s.field} ${s.search}`}>
          <span>Busca</span>
          <input value={f.q} onChange={set("q")} placeholder="Conta, produto, vendedor ou id" />
        </label>
        {activeFilters > 0 && (
          <button type="button" className={s.clear} onClick={() => setF({ ...EMPTY_FILTERS, closedDays: f.closedDays })}>
            Limpar filtros ({activeFilters})
          </button>
        )}
      </div>

      <div
        className={s.board}
        style={
          {
            "--cols": STAGES.map((st) => (collapsed.includes(st.id) ? "52px" : "minmax(260px, 1fr)")).join(" "),
            "--cols-mobile": STAGES.map((st) => (collapsed.includes(st.id) ? "52px" : "85vw")).join(" "),
          } as React.CSSProperties
        }
      >
        {STAGES.map((st) => {
          const isMin = collapsed.includes(st.id);
          const list = columns.get(st.id)!;
          const n = limit[st.id] ?? PAGE;
          const total =
            st.id === "Won" ? list.reduce((a, d) => a + (d.closeValue ?? 0), 0) : st.id === "Lost" ? list.reduce((a, d) => a + d.listPrice, 0) : list.reduce((a, d) => a + d.expectedValue, 0);
          const vencidos = st.id === "Engaging" ? list.filter((d) => d.momento === "vencido").length : 0;
          const canDrop = !!dragDeal && allowedTargets(dragDeal, canReopen(user, dragDeal)).some((x) => x.id === st.id);
          return (
            <section
              key={st.id}
              className={`${s.col} ${isMin ? s.colMin : ""} ${over === st.id && canDrop ? s.colOver : ""} ${dragDeal && !canDrop && dragDeal.stage !== st.id ? s.colNo : ""}`}
              onDragOver={(e) => {
                if (!dragDeal) return;
                e.preventDefault();
                setOver(st.id);
              }}
              onDragLeave={() => setOver((o) => (o === st.id ? null : o))}
              onDrop={(e) => {
                e.preventDefault();
                setOver(null);
                if (dragDeal) requestMove(dragDeal, st.id);
                setDragId(null);
              }}
              aria-label={`Coluna ${st.label}`}
            >
              {isMin ? (
                <button type="button" className={s.minBar} onClick={() => toggleCol(st.id)} aria-label={`Expandir coluna ${st.label} (${list.length} deals)`} title="Expandir coluna">
                  <Icon name="chevron" size={16} />
                  <span className={s.minCount}>{fmtInt(list.length)}</span>
                  <span className={s.minLabel}>{st.label}</span>
                </button>
              ) : (
              <>
              <header className={s.colHead}>
                <div className={s.colTitle}>
                  <b>{st.label}</b>
                  <button type="button" className={s.colToggle} onClick={() => toggleCol(st.id)} aria-label={`Minimizar coluna ${st.label}`} title="Minimizar coluna">
                    <Icon name="collapse" size={16} />
                  </button>
                </div>
                <span>
                  {fmtInt(list.length)} · {fmtUSD(total)}
                  {st.id === "Won" ? " fechados" : st.id === "Lost" ? " perdidos" : " esperados"}
                </span>
                {vencidos > 0 && <span className={s.alert}>{fmtInt(vencidos)} para reativar ou encerrar</span>}
              </header>
              <div className={s.cards}>
                {list.length === 0 && (
                  <p className={s.empty}>{st.id === "Prospecting" ? "Nenhum deal em prospecção." : "Nada aqui com esses filtros."}</p>
                )}
                {list.slice(0, n).map((d) => {
                  const editable = canEdit(user, d) && (d.stage === "Prospecting" || d.stage === "Engaging" || canReopen(user, d));
                  return (
                    <div
                      key={d.id}
                      className={`${s.drag} ${dragId === d.id ? s.dragging : ""}`}
                      draggable={editable}
                      onDragStart={(e) => {
                        e.dataTransfer.setData("text/plain", d.id);
                        e.dataTransfer.effectAllowed = "move";
                        setDragId(d.id);
                      }}
                      onDragEnd={() => {
                        setDragId(null);
                        setOver(null);
                      }}
                    >
                      <PipelineCard deal={d} showOffice={user.role !== "seller"} onOpen={() => setEditing(d.id)} />
                    </div>
                  );
                })}
                {list.length > n && (
                  <button type="button" className={s.more} onClick={() => setLimit({ ...limit, [st.id]: n + PAGE })}>
                    Mostrar mais ({fmtInt(list.length - n)} restantes)
                  </button>
                )}
              </div>
              </>
              )}
            </section>
          );
        })}
      </div>

      {editDeal && (
        <DealModal
          deal={editDeal}
          targets={targetsFor(editDeal)}
          onMove={(to) => requestMove(editDeal, to)}
          onClose={() => setEditing(null)}
          onSaved={(t) => flash(true, t)}
          onError={(t) => flash(false, t)}
        />
      )}
      {/* depois da ficha: a ficha de fechamento abre por cima dela */}
      {dialogs}
    </>
  );
}

function Sel({ label, value, onChange, options }: { label: string; value: string; onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void; options: (string | [string, string])[] }) {
  return (
    <label className={s.field}>
      <span>{label}</span>
      <select value={value} onChange={onChange}>
        <option value="">Todos</option>
        {options.map((o) => {
          const [v, l] = Array.isArray(o) ? o : [o, o];
          return (
            <option key={v} value={v}>
              {l}
            </option>
          );
        })}
      </select>
    </label>
  );
}
