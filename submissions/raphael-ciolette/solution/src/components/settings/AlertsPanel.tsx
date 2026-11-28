"use client";
// Alertas ativos do perfil no Início: quantos deals cada um encontrou e os primeiros da fila.
import Link from "next/link";
import { useApp } from "@/components/app/AppProvider";
import { Icon } from "@/components/app/icons";
import { fmtInt } from "@/components/panels/metrics";
import { matchAlert, useAlerts } from "./store";
import s from "./alerts.module.css";

export function AlertsPanel() {
  const { user, deals } = useApp();
  const { alerts } = useAlerts(user?.id);
  const active = alerts.filter((a) => a.active);
  if (!user || active.length === 0) return null;
  return (
    <section className={s.panel} aria-label="Alertas">
      <header className={s.head}>
        <span className={s.icon}>
          <Icon name="bell" size={16} />
        </span>
        <b>Seus alertas</b>
        <Link href="/configuracoes" className={s.link}>
          Configurar
        </Link>
      </header>
      <ul className={s.list}>
        {active.map((a) => {
          const found = deals.filter((d) => matchAlert(d, a)).sort((x, y) => (x.rank ?? 0) - (y.rank ?? 0));
          return (
            <li key={a.id} className={found.length ? s.hit : ""}>
              <div className={s.top}>
                <span className={s.name}>{a.name}</span>
                <span className={s.count}>{fmtInt(found.length)}</span>
              </div>
              <span className={s.deals}>
                {found.length === 0 ? "Nada agora." : found.slice(0, 3).map((d) => `${d.cardName} (${d.rank}º)`).join(" · ")}
                {found.length > 3 && ` +${fmtInt(found.length - 3)}`}
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
