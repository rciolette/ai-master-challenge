"use client";
import { useMemo } from "react";
import type { User } from "@/lib";
import { useApp } from "./AppProvider";
import s from "./shell.module.css";

function useGroups() {
  const { personas, repo } = useApp();
  return useMemo(() => {
    const director = personas.filter((p) => p.role === "director");
    const managers = personas.filter((p) => p.role === "manager");
    const sellers = [...personas.filter((p) => p.role === "seller")].sort((a, b) => a.name.localeCompare(b.name));
    const openBy = new Map<string, number>();
    for (const p of personas) openBy.set(p.id, repo.list(p).filter((d) => d.grade).length);
    return { director, managers, sellers, openBy };
  }, [personas, repo]);
}

/** Select compacto da sidebar ("Ver como…"). */
export function PersonaSelect() {
  const { user, setUserId } = useApp();
  const { director, managers, sellers } = useGroups();
  const opt = (p: User) => (
    <option key={p.id} value={p.id}>
      {p.name}
      {p.office ? ` · ${p.office}` : ""}
    </option>
  );
  return (
    <label className={s.persona}>
      <span>Ver como…</span>
      <select value={user?.id ?? ""} onChange={(e) => setUserId(e.target.value || null)}>
        <option value="">Escolher perfil</option>
        <optgroup label="Diretoria">{director.map(opt)}</optgroup>
        <optgroup label="Managers">{managers.map(opt)}</optgroup>
        <optgroup label="Vendedores">{sellers.map(opt)}</optgroup>
      </select>
    </label>
  );
}

/** Primeira tela: escolher o perfil (sem login nem senha). */
export function PersonaPicker() {
  const { setUserId } = useApp();
  const { director, managers, sellers, openBy } = useGroups();
  const btn = (p: User) => (
    <button key={p.id} type="button" className={s.pick} onClick={() => setUserId(p.id)}>
      <b>{p.name}</b>
      <small>
        {p.office ?? "Todos os escritórios"} · {openBy.get(p.id) ?? 0} abertos
      </small>
    </button>
  );
  return (
    <section className={s.picker}>
      <h1>Ver como…</h1>
      <p>
        Escolha um perfil para simular o acesso. Não há login: é uma demo. Vendedor vê só os próprios deals, manager vê o
        time e diretoria vê tudo (só leitura). Dá para trocar a qualquer momento na barra lateral.
      </p>
      <h2>Diretoria</h2>
      <div className={s.pickGrid}>{director.map(btn)}</div>
      <h2>Managers</h2>
      <div className={s.pickGrid}>{managers.map(btn)}</div>
      <h2>Vendedores</h2>
      <div className={s.pickGrid}>{sellers.map(btn)}</div>
    </section>
  );
}
