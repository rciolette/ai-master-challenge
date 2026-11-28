"use client";
// Faixa de ajuda no topo de cada página: uma linha sempre visível + "Como usar" com o passo a passo e legendas.
import { GRADE_HELP, PAGE_HELP, type HelpPage } from "@/content/help";
import { GRADE_META } from "@/components/design/meta";
import { Icon } from "./icons";
import s from "./help.module.css";

const STAGE_LEGEND = [
  { label: "Prospecção", text: "sem engajamento ainda" },
  { label: "Em negociação", text: "a idade do deal conta aqui" },
  { label: "Ganho", text: "pede o valor fechado" },
  { label: "Perdido", text: "pede o motivo" },
];

export function PageHelp({ page, grades = false, stages = false }: { page: HelpPage; grades?: boolean; stages?: boolean }) {
  const h = PAGE_HELP[page];
  return (
    <details className={s.help}>
      <summary className={s.summary}>
        <Icon name="info" size={16} className={s.icon} />
        <span className={s.text}>{h.summary}</span>
        <span className={s.more}>
          Como usar
          <Icon name="chevron" size={14} className={s.chev} />
        </span>
      </summary>
      <div className={s.body}>
        <ol className={s.steps}>
          {h.steps.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ol>
        {stages && (
          <ul className={s.legend} aria-label="Etapas do pipeline">
            {STAGE_LEGEND.map((st) => (
              <li key={st.label}>
                <b>{st.label}</b> {st.text}
              </li>
            ))}
          </ul>
        )}
        {grades && (
          <ul className={s.legend} aria-label="Legenda das notas">
            {GRADE_HELP.map((g) => (
              <li key={g.grade}>
                <span className={s.dot} style={{ background: GRADE_META[g.grade].cssVar }} aria-hidden>
                  {g.grade}
                </span>
                <span>
                  <span className="sr-only">Nota {g.grade}: </span>
                  {g.text}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </details>
  );
}
