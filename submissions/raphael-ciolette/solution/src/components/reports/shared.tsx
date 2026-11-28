"use client";
// Peças comuns de Vendas e Relatórios: período, filtros pela hierarquia do perfil e exportação em CSV.
// O escopo (quais deals cada perfil vê) já vem filtrado de src/lib (useApp().deals).
import { useEffect, useMemo, useState } from "react";
import { useApp } from "@/components/app/AppProvider";
import { Icon } from "@/components/app/icons";
import { OFFICES } from "@/components/panels/metrics";
import { seed, showsTeamFilters, type DealView, type User } from "@/lib";
import s from "./reports.module.css";

export interface Period {
  id: string;
  label: string;
  from: string;
  to: string;
}

/** Períodos com fechamento no dataset (mar–dez/2017). */
export const PERIODS: Period[] = [
  { id: "2017", label: "2017 (mar–dez)", from: "2017-01-01", to: "2017-12-31" },
  { id: "q4", label: "4º trimestre", from: "2017-10-01", to: "2017-12-31" },
  { id: "q3", label: "3º trimestre", from: "2017-07-01", to: "2017-09-30" },
  { id: "q2", label: "2º trimestre", from: "2017-04-01", to: "2017-06-30" },
  { id: "q1", label: "1º trimestre (mar)", from: "2017-01-01", to: "2017-03-31" },
  { id: "dez", label: "Dezembro", from: "2017-12-01", to: "2017-12-31" },
];

export interface ScopeFilters {
  period: string;
  office: string;
  manager: string;
  agent: string;
  product: string;
  q: string;
}
const EMPTY: ScopeFilters = { period: "2017", office: "", manager: "", agent: "", product: "", q: "" };

export const periodOf = (id: string) => PERIODS.find((p) => p.id === id) ?? PERIODS[0];
export const inPeriod = (date: string | null, p: Period) => !!date && date >= p.from && date <= p.to;

/** Filtros pela hierarquia: diretoria escolhe região/manager/vendedor; manager escolhe vendedor; vendedor só o próprio. */
export function useScopeFilters() {
  const { user, deals } = useApp();
  const [f, setF] = useState<ScopeFilters>(EMPTY);
  const userId = user?.id;
  useEffect(() => setF(EMPTY), [userId]);

  const team = useMemo(() => {
    const visible = new Set(deals.map((d) => d.agent));
    return seed.team.filter((t) => visible.has(t.agent) || (user?.role === "manager" && t.manager === user.name));
  }, [deals, user]);
  const managers = [...new Set(team.filter((t) => !f.office || t.office === f.office).map((t) => t.manager))].sort();
  const agents = team.filter((t) => (!f.office || t.office === f.office) && (!f.manager || t.manager === f.manager)).map((t) => t.agent).sort();

  const scoped = useMemo(() => {
    const q = f.q.trim().toLowerCase();
    return deals.filter(
      (d) =>
        (!f.office || d.office === f.office) &&
        (!f.manager || d.manager === f.manager) &&
        (!f.agent || d.agent === f.agent) &&
        (!f.product || d.product === f.product) &&
        (!q || [d.id, d.account ?? "", d.cardName, d.agent].some((t) => t.toLowerCase().includes(q))),
    );
  }, [deals, f]);

  const set = (k: keyof ScopeFilters, v: string) =>
    setF((prev) => ({ ...prev, [k]: v, ...(k === "office" ? { manager: "", agent: "" } : k === "manager" ? { agent: "" } : {}) }));

  return { user, f, set, reset: () => setF({ ...EMPTY, period: f.period }), scoped, period: periodOf(f.period), managers, agents };
}

export function ScopeFilterBar({
  user,
  f,
  set,
  reset,
  managers,
  agents,
  search,
  children,
}: {
  user: User;
  f: ScopeFilters;
  set: (k: keyof ScopeFilters, v: string) => void;
  reset: () => void;
  managers: string[];
  agents: string[];
  search?: string;
  children?: React.ReactNode;
}) {
  const team = showsTeamFilters(user);
  const active = (["office", "manager", "agent", "product", "q"] as const).filter((k) => f[k]).length;
  return (
    <div className={s.filters}>
      <Field label="Período" value={f.period} onChange={(v) => set("period", v)} options={PERIODS.map((p) => [p.id, p.label])} noAll />
      {team && user.role === "director" && <Field label="Região" value={f.office} onChange={(v) => set("office", v)} options={OFFICES} />}
      {team && user.role === "director" && <Field label="Manager" value={f.manager} onChange={(v) => set("manager", v)} options={managers} />}
      {team && <Field label="Vendedor" value={f.agent} onChange={(v) => set("agent", v)} options={agents} />}
      <Field label="Produto" value={f.product} onChange={(v) => set("product", v)} options={seed.products.map((p) => p.product)} />
      {search && (
        <label className={s.field}>
          <span>Busca</span>
          <input value={f.q} onChange={(e) => set("q", e.target.value)} placeholder={search} />
        </label>
      )}
      {active > 0 && (
        <button type="button" className={s.clear} onClick={reset}>
          Limpar filtros ({active})
        </button>
      )}
      <div className={s.filtersEnd}>{children}</div>
    </div>
  );
}

function Field({ label, value, onChange, options, noAll }: { label: string; value: string; onChange: (v: string) => void; options: (string | [string, string])[]; noAll?: boolean }) {
  return (
    <label className={s.field}>
      <span>{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)}>
        {!noAll && <option value="">Todos</option>}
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

/** Gera e baixa um CSV (separador ";" para abrir direto no Excel em pt-BR). */
export function downloadCsv(filename: string, rows: (string | number | null | undefined)[][]) {
  const esc = (v: string | number | null | undefined) => {
    const t = v === null || v === undefined ? "" : String(v);
    return /[";\n]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t;
  };
  const csv = "﻿" + rows.map((r) => r.map(esc).join(";")).join("\n");
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function ExportButton({ onClick, label = "Exportar CSV" }: { onClick: () => void; label?: string }) {
  return (
    <button type="button" className={s.export} onClick={onClick}>
      <Icon name="download" size={16} />
      {label}
    </button>
  );
}

const MONTHS = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
export const monthLabel = (ym: string) => `${MONTHS[Number(ym.slice(5, 7)) - 1]}/${ym.slice(2, 4)}`;
export const fmtDateBR = (d: string | null | undefined) => (d ? d.split("-").reverse().join("/") : "—");
export const cycleDays = (d: DealView) => (d.engageDate && d.closeDate ? Math.round((Date.parse(d.closeDate) - Date.parse(d.engageDate)) / 86_400_000) : null);
export const sectorOf = (d: DealView) => d.sector ?? "—";
