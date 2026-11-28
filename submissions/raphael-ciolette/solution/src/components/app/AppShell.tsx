"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AppProvider, useApp } from "./AppProvider";
import { Icon, type IconName } from "./icons";
import { LoginScreen } from "./LoginScreen";
import { ThemeToggle } from "./ThemeToggle";
import s from "./shell.module.css";

type NavItem = { href: string; label: string; icon: IconName; teamOnly?: boolean };
const NAV: NavItem[] = [
  { href: "/", label: "Início", icon: "home" },
  { href: "/pipeline", label: "Pipeline", icon: "kanban" },
  { href: "/vendas", label: "Vendas", icon: "sales" },
  { href: "/relatorios", label: "Relatórios", icon: "chart" },
  { href: "/time", label: "Painel do time", icon: "users", teamOnly: true },
];
/** Links de apoio: ficam acima do bloco do usuário. */
const NAV_SUPPORT: NavItem[] = [
  { href: "/como-funciona", label: "Como o score funciona", icon: "help" },
  { href: "/configuracoes", label: "Configurações", icon: "settings" },
];
const MINI_KEY = "lead-scorer:sidebar-mini:v1";

const ROLE_PT = { seller: "Vendedor", manager: "Manager", director: "Diretoria" } as const;

const initials = (name: string) =>
  name
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();

function Shell({ children }: { children: React.ReactNode }) {
  const { user, repo, setUserId, today } = useApp();
  const path = usePathname();
  const [menu, setMenu] = useState(false);
  // sidebar minimizada (só ícones), lembrada neste navegador
  const [mini, setMini] = useState(false);
  useEffect(() => {
    try {
      setMini(window.localStorage.getItem(MINI_KEY) === "1");
    } catch {
      /* sem storage */
    }
  }, []);
  const toggleMini = () =>
    setMini((m) => {
      try {
        window.localStorage.setItem(MINI_KEY, m ? "0" : "1");
      } catch {
        /* sem storage */
      }
      return !m;
    });
  const isPreview = path.startsWith("/preview");
  const link = (n: NavItem) => {
    const active = n.href === "/" ? path === "/" : path.startsWith(n.href);
    return (
      <Link
        key={n.href}
        href={n.href}
        className={`${s.navItem} ${active ? s.active : ""}`}
        aria-current={active ? "page" : undefined}
        title={mini ? n.label : undefined}
        aria-label={mini ? n.label : undefined}
      >
        <Icon name={n.icon} size={18} className={s.navIcon} />
        <span className={s.label}>{n.label}</span>
      </Link>
    );
  };

  // Sem perfil escolhido: tela de acesso em página cheia, sem sidebar (a /preview do design system segue aberta).
  if (!user && !isPreview) return <LoginScreen />;

  return (
    <div className={`${s.app} ${mini ? s.mini : ""}`}>
      <aside className={`${s.side} ${menu ? s.sideOpen : ""}`}>
        <div className={s.brand}>
          <button
            type="button"
            className={s.miniBtn}
            onClick={toggleMini}
            aria-label={mini ? "Expandir barra lateral" : "Minimizar barra lateral"}
            aria-expanded={!mini}
            title={mini ? "Expandir barra lateral" : "Minimizar barra lateral"}
          >
            <Icon name="sidebar" size={18} />
          </button>
          <span className={s.logo} aria-hidden>
            LS
          </span>
          <div className={s.brandText}>
            <b>Lead Scorer</b>
            <small>Hoje do app: {today.split("-").reverse().join("/")}</small>
          </div>
        </div>
        <nav className={s.nav} aria-label="Páginas" onClick={() => setMenu(false)}>
          {NAV.filter((n) => !n.teamOnly || (user && user.role !== "seller")).map(link)}
        </nav>
        <div className={s.sideFoot}>
          <nav className={s.nav} aria-label="Apoio" onClick={() => setMenu(false)}>
            {NAV_SUPPORT.map(link)}
          </nav>
          {user && (
            <div className={s.me}>
              <span className={s.avatar} aria-hidden>
                {user.role === "director" ? "DI" : initials(user.name)}
              </span>
              <div className={s.meText} title={mini ? user.name : undefined}>
                <b>{user.name}</b>
                <small>
                  {ROLE_PT[user.role]}
                  {user.office ? ` · ${user.office}` : ""}
                  {user.role === "director" ? " · só leitura" : ""}
                </small>
              </div>
            </div>
          )}
          <button type="button" className={s.footBtn} onClick={() => setUserId(null)} title={mini ? "Trocar perfil" : undefined} aria-label={mini ? "Trocar perfil" : undefined}>
            <Icon name="logout" size={16} />
            <span className={s.label}>Trocar perfil</span>
          </button>
          <div className={s.footRow}>
            <ThemeToggle />
            <button
              type="button"
              className={s.iconBtn}
              title="Resetar demo"
              aria-label="Resetar demo: apagar as edições deste navegador"
              onClick={() => {
                if (confirm("Apagar todas as edições feitas neste navegador e voltar aos dados originais?")) repo.reset();
              }}
            >
              <Icon name="reset" size={16} />
            </button>
          </div>
          <Link href="/preview" className={s.small}>
            Design system
          </Link>
        </div>
      </aside>
      {menu && <button type="button" className={s.scrim} aria-label="Fechar menu" onClick={() => setMenu(false)} />}
      <div className={s.mainWrap}>
        <header className={s.topbar}>
          <button type="button" className={s.burger} onClick={() => setMenu(!menu)} aria-label="Abrir menu" aria-expanded={menu}>
            <Icon name="menu" size={20} />
          </button>
          <b>Lead Scorer</b>
        </header>
        <main className={s.main}>{children}</main>
      </div>
    </div>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <AppProvider>
      <Shell>{children}</Shell>
    </AppProvider>
  );
}
