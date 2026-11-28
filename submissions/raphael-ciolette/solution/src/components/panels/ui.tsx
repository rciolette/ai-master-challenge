// Blocos visuais simples: cabeçalho de página, KPI e barras horizontais (sem biblioteca de gráfico).
import s from "./panels.module.css";

export function PageHeader({ title, subtitle, children }: { title: string; subtitle?: React.ReactNode; children?: React.ReactNode }) {
  return (
    <header className={s.pageHead}>
      <div>
        <h1>{title}</h1>
        {subtitle && <p>{subtitle}</p>}
      </div>
      {children}
    </header>
  );
}

export function Kpi({ label, value, hint }: { label: string; value: React.ReactNode; hint?: React.ReactNode }) {
  return (
    <div className={s.kpi}>
      <span className={s.kpiLabel}>{label}</span>
      <span className={s.kpiValue}>{value}</span>
      {hint && <span className={s.kpiHint}>{hint}</span>}
    </div>
  );
}

export interface Bar {
  label: string;
  value: number;
  text: string;
  color?: string;
  title?: string;
}

/** Barras horizontais com rótulo e valor em texto (o valor nunca depende só da cor). */
export function Bars({ bars, max }: { bars: Bar[]; max?: number }) {
  const m = max ?? Math.max(1, ...bars.map((b) => b.value));
  return (
    <ul className={s.bars}>
      {bars.map((b) => (
        <li key={b.label} title={b.title ?? `${b.label}: ${b.text}`}>
          <span className={s.barLabel}>{b.label}</span>
          <span className={s.barTrack}>
            <span className={s.barFill} style={{ width: `${(b.value / m) * 100}%`, background: b.color }} />
          </span>
          <span className={s.barText}>{b.text}</span>
        </li>
      ))}
    </ul>
  );
}

export function Panel({ title, note, children, wide }: { title: string; note?: React.ReactNode; children: React.ReactNode; wide?: boolean }) {
  return (
    <section className={`${s.panel} ${wide ? s.wide : ""}`}>
      <h2>{title}</h2>
      {note && <p className={s.note}>{note}</p>}
      {children}
    </section>
  );
}
