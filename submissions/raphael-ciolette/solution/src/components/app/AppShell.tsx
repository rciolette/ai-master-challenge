"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { TODAY } from "@/lib";
import { AppProvider, useApp } from "./AppProvider";
import { PersonaPicker, PersonaSelect } from "./PersonaSelect";
import s from "./shell.module.css";

const NAV = [
  { href: "/", label: "Início", icon: "⌂" },
  { href: "/pipeline", label: "Pipeline", icon: "▦" },
  { href: "/time", label: "Painel do time", icon: "▤", teamOnly: true },
  { href: "/como-funciona", label: "Como o score funciona", icon: "?" },
];

const ROLE_PT = { seller: "Vendedor", manager: "Manager", director: "Diretoria" } as const;

function Shell({ children }: { children: React.ReactNode }) {
  const { user, repo } = useApp();
  const path = usePathname();
  const [menu, setMenu] = useState(false);
  const isPreview = path.startsWith("/preview");

  return (
    <div className={s.app}>
      <aside className={`${s.side} ${menu ? s.sideOpen : ""}`}>
        <div className={s.brand}>
          <span className={s.logo} aria-hidden>
            LS
          </span>
          <div>
            <b>Lead Scorer</b>
            <small>Hoje do app: {TODAY.split("-").reverse().join("/")}</small>
          </div>
        </div>
        <nav className={s.nav} onClick={() => setMenu(false)}>
          {NAV.filter((n) => !n.teamOnly || (user && user.role !== "seller")).map((n) => {
            const active = n.href === "/" ? path === "/" : path.startsWith(n.href);
            return (
              <Link key={n.href} href={n.href} className={`${s.navItem} ${active ? s.active : ""}`}>
                <span aria-hidden className={s.navIcon}>
                  {n.icon}
                </span>
                {n.label}
              </Link>
            );
          })}
        </nav>
        <div className={s.sideFoot}>
          <PersonaSelect />
          {user && <p className={s.role}>Perfil: {ROLE_PT[user.role]}{user.office ? ` · ${user.office}` : ""}{user.role === "director" ? " · só leitura" : ""}</p>}
          <button
            type="button"
            className={s.reset}
            onClick={() => {
              if (confirm("Apagar todas as edições feitas neste navegador e voltar aos dados originais?")) repo.reset();
            }}
          >
            Resetar demo
          </button>
          <Link href="/preview" className={s.small}>
            Design system
          </Link>
        </div>
      </aside>
      <div className={s.mainWrap}>
        <header className={s.topbar}>
          <button type="button" className={s.burger} onClick={() => setMenu(!menu)} aria-label="Abrir menu">
            ☰
          </button>
          <b>Lead Scorer</b>
        </header>
        <main className={s.main}>{user || isPreview ? children : <PersonaPicker />}</main>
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
