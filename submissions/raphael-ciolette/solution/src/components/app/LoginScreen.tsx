"use client";
// Tela de acesso (sem sidebar): escolhe o perfil como num login, sem senha.
// Hierarquia: escritório → manager → vendedor. A regra de acesso continua em src/lib/auth.
import { useMemo, useState } from "react";
import { TODAY, type Office, type Role, type User } from "@/lib";
import { GRADE_HELP, PAGES_HELP, ROLE_HELP } from "@/content/help";
import { GRADE_META } from "@/components/design/meta";
import { useApp } from "./AppProvider";
import { Icon } from "./icons";
import { ThemeToggle } from "./ThemeToggle";
import s from "./login.module.css";

const TABS: { id: Role; label: string }[] = [
  { id: "director", label: "Diretoria" },
  { id: "manager", label: "Managers" },
  { id: "seller", label: "Vendedores" },
];
const OFFICES: Office[] = ["Central", "East", "West"];

const norm = (t: string) =>
  t
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();

const plural = (n: number, one: string, many: string) => `${n.toLocaleString("pt-BR")} ${n === 1 ? one : many}`;

export function LoginScreen() {
  const { personas, repo, setUserId } = useApp();
  const [tab, setTab] = useState<Role>("seller");
  const [office, setOffice] = useState<Office | "">("");
  const [query, setQuery] = useState("");
  const [picked, setPicked] = useState<string | null>(null);
  const [open, setOpen] = useState<Set<string>>(new Set());

  const data = useMemo(() => {
    const openBy = new Map<string, number>();
    for (const p of personas) openBy.set(p.id, repo.list(p).filter((d) => d.grade).length);
    const director = personas.filter((p) => p.role === "director");
    const managers = personas.filter((p) => p.role === "manager");
    const sellers = personas.filter((p) => p.role === "seller").sort((a, b) => a.name.localeCompare(b.name));
    const teamSize = new Map<string, number>();
    for (const sl of sellers) if (sl.manager) teamSize.set(sl.manager, (teamSize.get(sl.manager) ?? 0) + 1);
    return { openBy, director, managers, sellers, teamSize };
  }, [personas, repo]);

  const q = norm(query.trim());
  const inOffice = (p: User) => !office || p.office === office;
  const managers = data.managers.filter(inOffice);
  const sellerGroups = managers
    .map((m) => ({ manager: m, sellers: data.sellers.filter((sl) => sl.manager === m.name && (!q || norm(sl.name).includes(q))) }))
    .filter((g) => g.sellers.length > 0);
  const found = sellerGroups.reduce((n, g) => n + g.sellers.length, 0);

  const pickedUser = personas.find((p) => p.id === picked) ?? null;
  const selectTab = (r: Role) => {
    setTab(r);
    setPicked(r === "director" ? data.director[0]?.id ?? null : null);
  };
  const toggleGroup = (id: string) =>
    setOpen((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const option = (p: User, meta: string) => {
    const n = data.openBy.get(p.id) ?? 0;
    return (
      <label key={p.id} className={`${s.option} ${picked === p.id ? s.optionOn : ""}`}>
        <input type="radio" name="persona" value={p.id} checked={picked === p.id} onChange={() => setPicked(p.id)} className={s.radio} />
        <span className={s.optName}>{p.name}</span>
        <span className={s.optMeta}>{meta}</span>
        <span className={`${s.optCount} ${n === 0 ? s.optZero : ""}`}>{n === 0 ? "sem deals abertos" : plural(n, "aberto", "abertos")}</span>
      </label>
    );
  };

  return (
    <div className={s.page}>
      <form
        className={s.card}
        aria-labelledby="login-title"
        onSubmit={(e) => {
          e.preventDefault();
          if (picked) setUserId(picked);
        }}
      >
        <header className={s.head}>
          <span className={s.logo} aria-hidden>
            LS
          </span>
          <div className={s.brand}>
            <b>Lead Scorer</b>
            <small>Hoje do app: {TODAY.split("-").reverse().join("/")}</small>
          </div>
          <ThemeToggle />
        </header>

        <div>
          <h1 id="login-title" className={s.title}>
            Entrar como
          </h1>
        </div>

        <div role="tablist" aria-label="Tipo de acesso" className={s.tabs}>
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              id={`tab-${t.id}`}
              aria-selected={tab === t.id}
              aria-controls="login-panel"
              className={`${s.tab} ${tab === t.id ? s.tabOn : ""}`}
              onClick={() => selectTab(t.id)}
            >
              {t.label}
            </button>
          ))}
        </div>
        <p className={s.roleHint}>{ROLE_HELP[tab]}</p>

        <div id="login-panel" role="tabpanel" aria-labelledby={`tab-${tab}`} className={s.panel}>
          {tab !== "director" && (
            <fieldset className={s.offices}>
              <legend className={s.label}>Escritório</legend>
              <div className={s.chips}>
                {(["", ...OFFICES] as const).map((o) => (
                  <button
                    key={o || "todos"}
                    type="button"
                    aria-pressed={office === o}
                    className={`${s.chip} ${office === o ? s.chipOn : ""}`}
                    onClick={() => {
                      setOffice(o);
                      setPicked(null);
                    }}
                  >
                    {o || "Todos"}
                  </button>
                ))}
              </div>
            </fieldset>
          )}

          {tab === "director" && <div className={s.list} role="radiogroup" aria-label="Diretoria">{data.director.map((p) => option(p, "Todos os escritórios · só leitura"))}</div>}

          {tab === "manager" && (
            <div className={s.list} role="radiogroup" aria-label="Managers">
              {managers.map((m) => option(m, `${m.office} · time de ${data.teamSize.get(m.name) ?? 0}`))}
            </div>
          )}

          {tab === "seller" && (
            <>
              <label className={s.search}>
                <Icon name="search" size={16} />
                <span className="sr-only">Buscar vendedor</span>
                <input type="search" placeholder="Buscar vendedor pelo nome" value={query} onChange={(e) => setQuery(e.target.value)} />
              </label>
              <p className={s.count} aria-live="polite">
                {q ? `${plural(found, "vendedor encontrado", "vendedores encontrados")}` : "Abra o grupo do manager para ver o time."}
              </p>
              <div className={s.list}>
                {sellerGroups.map(({ manager, sellers }) => {
                  const isOpen = !!q || open.has(manager.id) || sellers.some((sl) => sl.id === picked);
                  const regionId = `grp-${manager.id}`;
                  return (
                    <div key={manager.id} className={s.group}>
                      <button
                        type="button"
                        className={s.groupHead}
                        aria-expanded={isOpen}
                        aria-controls={regionId}
                        onClick={() => toggleGroup(manager.id)}
                      >
                        <Icon name="chevron" size={16} className={`${s.chev} ${isOpen ? s.chevOpen : ""}`} />
                        <span className={s.groupName}>{manager.name}</span>
                        <span className={s.groupMeta}>
                          {manager.office} · {plural(sellers.length, "vendedor", "vendedores")}
                        </span>
                      </button>
                      {isOpen && (
                        <div id={regionId} role="radiogroup" aria-label={`Time de ${manager.name}`} className={s.groupBody}>
                          {sellers.map((sl) => option(sl, sl.office ?? ""))}
                        </div>
                      )}
                    </div>
                  );
                })}
                {sellerGroups.length === 0 && <p className={s.count}>Nenhum vendedor com esse nome neste escritório.</p>}
              </div>
            </>
          )}
        </div>

        <button type="submit" className={s.submit} disabled={!pickedUser}>
          {pickedUser ? `Entrar como ${pickedUser.name}` : "Escolha um perfil"}
          <Icon name="arrow" size={18} />
        </button>

        <details className={s.howto}>
          <summary>
            <Icon name="info" size={16} />
            Como usar o app
          </summary>
          <div className={s.howtoBody}>
            <h2>Páginas</h2>
            <ul>
              {PAGES_HELP.map((p) => (
                <li key={p.page}>
                  <b>{p.page}</b>: {p.text}
                  {p.teamOnly ? " (manager e diretoria)" : ""}.
                </li>
              ))}
            </ul>
            <h2>Notas</h2>
            <ul className={s.grades}>
              {GRADE_HELP.map((g) => (
                <li key={g.grade}>
                  <span className={s.gradeDot} style={{ background: GRADE_META[g.grade].cssVar, color: GRADE_META[g.grade].onVar }} aria-hidden>
                    {g.grade}
                  </span>
                  <span>
                    <span className="sr-only">Nota {g.grade}: </span>
                    {g.text}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </details>

        <p className={s.foot}>Demo sem senha: o perfil é uma simulação para avaliar o app, não é segurança.</p>
      </form>
    </div>
  );
}
