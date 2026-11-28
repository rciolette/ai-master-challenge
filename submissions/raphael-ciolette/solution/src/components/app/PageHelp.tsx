"use client";
// Botão "Como usar" no canto superior direito de cada página. Abre um painel com o resumo, o passo a passo e as legendas.
import { useEffect, useId, useRef, useState } from "react";
import { GRADE_HELP, PAGE_HELP, type HelpPage } from "@/content/help";
import { ACTION_META, GRADE_META } from "@/components/design/meta";
import { ActionTag } from "@/components/tags";
import type { ActionTag as ActionKey } from "@/lib";
import { Icon } from "./icons";
import s from "./help.module.css";

const STAGE_LEGEND = [
  { label: "Prospecção", text: "sem engajamento ainda" },
  { label: "Em negociação", text: "a idade do deal conta aqui" },
  { label: "Ganho", text: "pede o valor fechado" },
  { label: "Perdido", text: "pede o motivo" },
];

export function PageHelp({ page, grades = false, stages = false, actions = false }: { page: HelpPage; grades?: boolean; stages?: boolean; actions?: boolean }) {
  const h = PAGE_HELP[page];
  const [open, setOpen] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);
  const panelId = useId();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const onClick = (e: MouseEvent) => wrap.current && !wrap.current.contains(e.target as Node) && setOpen(false);
    window.addEventListener("keydown", onKey);
    window.addEventListener("mousedown", onClick);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("mousedown", onClick);
    };
  }, [open]);

  return (
    <div className={s.wrap} ref={wrap}>
      <button type="button" className={s.btn} aria-expanded={open} aria-controls={panelId} onClick={() => setOpen(!open)}>
        <Icon name="help" size={16} />
        Como usar
      </button>
      {open && (
        <div id={panelId} role="dialog" aria-label="Como usar esta página" className={s.panel}>
          <p className={s.summary}>{h.summary}</p>
          <ol className={s.steps}>
            {h.steps.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ol>
          {stages && (
            <>
              <h3 className={s.title}>Etapas</h3>
              <ul className={s.legend}>
                {STAGE_LEGEND.map((st) => (
                  <li key={st.label}>
                    <b>{st.label}</b> {st.text}
                  </li>
                ))}
              </ul>
            </>
          )}
          {actions && (
            <>
              <h3 className={s.title}>Palavras de ação</h3>
              <ul className={s.legend}>
                {(Object.keys(ACTION_META) as ActionKey[]).map((a) => (
                  <li key={a}>
                    <ActionTag action={a} />
                    <span>{ACTION_META[a].initiative}</span>
                  </li>
                ))}
              </ul>
            </>
          )}
          {grades && (
            <>
              <h3 className={s.title}>Notas</h3>
              <ul className={s.legend}>
                {GRADE_HELP.map((g) => (
                  <li key={g.grade}>
                    <span className={s.dot} style={{ background: GRADE_META[g.grade].cssVar, color: GRADE_META[g.grade].onVar }} aria-hidden>
                      {g.grade}
                    </span>
                    <span>
                      <span className="sr-only">Nota {g.grade}: </span>
                      {g.text}
                    </span>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      )}
    </div>
  );
}
