"use client";
// Seletor de tema com 3 opções. A preferência fica no localStorage; "Sistema" acompanha o macOS/Windows em tempo real.
import { useEffect, useState } from "react";
import { Icon, type IconName } from "./icons";
import { THEME_KEY, type ThemePref } from "./theme-script";
import s from "./theme.module.css";

const OPTIONS: { id: ThemePref; label: string; icon: IconName }[] = [
  { id: "light", label: "Claro", icon: "sun" },
  { id: "system", label: "Sistema", icon: "monitor" },
  { id: "dark", label: "Escuro", icon: "moon" },
];

const media = () => window.matchMedia("(prefers-color-scheme: dark)");

function apply(pref: ThemePref) {
  const dark = pref === "dark" || (pref === "system" && media().matches);
  const root = document.documentElement;
  root.dataset.theme = dark ? "dark" : "light";
  root.dataset.themePref = pref;
}

function readPref(): ThemePref {
  const p = document.documentElement.dataset.themePref;
  return p === "light" || p === "dark" ? p : "system";
}

export function ThemeToggle({ className }: { className?: string }) {
  const [pref, setPref] = useState<ThemePref>("system");

  useEffect(() => setPref(readPref()), []);

  useEffect(() => {
    if (pref !== "system") return;
    const m = media();
    const onChange = () => apply("system");
    m.addEventListener("change", onChange);
    return () => m.removeEventListener("change", onChange);
  }, [pref]);

  const choose = (p: ThemePref) => {
    setPref(p);
    apply(p);
    try {
      window.localStorage.setItem(THEME_KEY, p);
    } catch {
      /* sem storage: vale só nesta aba */
    }
  };

  return (
    <div role="radiogroup" aria-label="Tema" className={`${s.toggle} ${className ?? ""}`}>
      {OPTIONS.map((o) => (
        <button
          key={o.id}
          type="button"
          role="radio"
          aria-checked={pref === o.id}
          aria-label={`Tema ${o.label.toLowerCase()}`}
          title={o.label}
          className={`${s.opt} ${pref === o.id ? s.on : ""}`}
          onClick={() => choose(o.id)}
        >
          <Icon name={o.icon} size={16} />
        </button>
      ))}
    </div>
  );
}
