"use client";
// Configurações: data simulada do app (calendário), rotina diária com regras e log, e alertas personalizados.
// Hierarquia: cada perfil cria os próprios alertas sobre o que enxerga; a rotina só move deals que o perfil pode editar
// (diretoria é só leitura: vê o log e a data, mas a rotina não move nada por ela).
import { useState } from "react";
import { useApp } from "@/components/app/AppProvider";
import { Icon } from "@/components/app/icons";
import { PageHelp } from "@/components/app/PageHelp";
import { ACTION_META, GRADE_META } from "@/components/design/meta";
import { Kpi, PageHeader, Panel } from "@/components/panels/ui";
import p from "@/components/panels/panels.module.css";
import { GRADE_LIST, fmtInt } from "@/components/panels/metrics";
import { ActionTag } from "@/components/tags";
import { seed, type ActionTag as ActionKey, type Grade, type RoutineSettings } from "@/lib";
import { matchAlert, useAlerts, useRoutineSettings, type Alert } from "./store";
import s from "./settings.module.css";

const fmt = (d: string) => d.split("-").reverse().join("/");
const WEEKDAYS = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"];
const weekday = (d: string) => WEEKDAYS[new Date(`${d}T12:00:00Z`).getUTCDay()];
const ACTIONS = Object.keys(ACTION_META) as ActionKey[];
const EMPTY_ALERT: Omit<Alert, "id"> = { name: "", action: "", grade: "", minValue: 0, product: "", agent: "", active: true };

export function SettingsView() {
  const { user, repo, deals, personas, today } = useApp();
  const { settings, save: saveSettings } = useRoutineSettings();
  const { alerts, save: saveAlerts } = useAlerts(user?.id);
  const [draft, setDraft] = useState<Omit<Alert, "id">>(EMPTY_ALERT);
  const [msg, setMsg] = useState<string | null>(null);

  if (!user) return null;
  const readOnly = user.role === "director";
  const team = user.role !== "seller";
  const agents = [...new Set(deals.map((d) => d.agent))].sort();
  const editable = deals.filter((d) => d.stage === "Engaging" && !readOnly);
  const preview = (r: RoutineSettings) =>
    editable.filter(
      (d) =>
        (r.autoClose.enabled && d.actionTag === "revisar" && (d.ageDays ?? 0) > r.autoClose.days) ||
        (r.autoCloseHigh.enabled && d.actionTag === "reativar" && (d.ageDays ?? 0) > r.autoCloseHigh.days),
    ).length;
  const nameOf = (id: string) => personas.find((x) => x.id === id)?.name ?? id;
  const log = repo.routineLog.filter((e) => readOnly || e.by === user.id || user.role === "manager");

  const run = () => {
    const e = repo.runRoutine(user, settings);
    setMsg(`Rotina de ${fmt(e.today)}: ${e.moved} deal(s) movido(s) pelas regras.`);
  };
  const advance = (n: number) => {
    const out = repo.advance(user, n, settings);
    const moved = out.reduce((a, e) => a + e.moved, 0);
    const changed = out.reduce((a, e) => a + e.changed, 0);
    setMsg(`Avançou para ${fmt(repo.today)}: ${changed} deal(s) mudaram de ação, ${moved} movido(s) pelas regras.`);
  };
  const setRule = (k: keyof RoutineSettings, patch: Partial<RoutineSettings[keyof RoutineSettings]>) => saveSettings({ ...settings, [k]: { ...settings[k], ...patch } });

  const addAlert = (e: React.FormEvent) => {
    e.preventDefault();
    const name = draft.name.trim() || autoName(draft);
    saveAlerts([...alerts, { ...draft, name, id: `alerta-${Date.now()}` }]);
    setDraft(EMPTY_ALERT);
  };

  return (
    <>
      <PageHeader
        title="Configurações"
        subtitle={readOnly ? "Data do app, log da rotina e seus alertas. A diretoria não move deals." : "Data do app, rotina diária com regras e seus alertas personalizados."}
        help={<PageHelp page="config" />}
      />

      <div className={p.kpis}>
        <Kpi label="Hoje do app" value={fmt(today)} hint={`${weekday(today)} · dataset termina em ${fmt(repo.baseToday)}`} />
        <Kpi label="Alertas ativos" value={fmtInt(alerts.filter((a) => a.active).length)} hint={`${fmtInt(alerts.reduce((n, a) => n + (a.active ? deals.filter((d) => matchAlert(d, a)).length : 0), 0))} deals encontrados`} />
        <Kpi label="Regras de movimento" value={`${[settings.autoClose, settings.autoCloseHigh].filter((r) => r.enabled).length} de 2`} hint="ligadas na rotina" />
        <Kpi label="Rodadas da rotina" value={fmtInt(repo.routineLog.length)} hint={repo.routineLog[0] ? `última em ${fmt(repo.routineLog[0].today)}` : "nenhuma ainda"} />
      </div>

      {msg && (
        <p role="status" className={s.msg}>
          {msg}
        </p>
      )}

      <div className={p.grid}>
        <Panel title="Data do app" note="O dataset para em 31/12/2017. A data simulada segue o calendário a partir daí: ao avançar, a idade dos deals aumenta e nota, ação e ordem são recalculadas.">
          <div className={s.dateRow}>
            <label className={s.field}>
              <span>
                <Icon name="calendar" size={14} /> Data simulada
              </span>
              <input type="date" value={today} min={repo.baseToday} onChange={(e) => e.target.value && repo.setToday(e.target.value)} />
            </label>
            <div className={s.btns}>
              <button type="button" className={s.primary} onClick={() => advance(1)}>
                Avançar 1 dia
              </button>
              <button type="button" className={s.ghost} onClick={() => advance(7)}>
                Avançar 7 dias
              </button>
              <button type="button" className={s.ghost} onClick={() => repo.setToday(repo.baseToday)} disabled={today === repo.baseToday}>
                Voltar para 31/12/2017
              </button>
            </div>
          </div>
          <p className={p.note}>Avançar roda a rotina a cada dia. Mudar a data no calendário só recalcula, sem rodar as regras. As datas não são reais: seguem a lógica do dataset.</p>
        </Panel>

        <Panel title="Rotina diária" note={readOnly ? "A diretoria vê as regras e o log, mas a rotina só move deals de quem pode editar (vendedor ou manager)." : "Atualiza as palavras de ação e aplica as regras ligadas nos deals que você pode editar. Todo movimento automático entra no histórico do deal como “Rotina diária”."}>
          <div className={s.rules}>
            <Rule
              title="Encerrar parados sem chance"
              text="Deals com a ação Encerrar há mais de"
              rule={settings.autoClose}
              disabled={readOnly}
              onChange={(patch) => setRule("autoClose", patch)}
              suffix="dias em negociação vão para Perdido (objeção: Sem resposta)."
            />
            <Rule
              title="Encerrar valor alto sem retomada"
              text="Deals com a ação Reativar há mais de"
              rule={settings.autoCloseHigh}
              disabled={readOnly}
              onChange={(patch) => setRule("autoCloseHigh", patch)}
              suffix="dias também vão para Perdido."
            />
          </div>
          {!readOnly && <p className={p.note}>Hoje as regras ligadas moveriam {fmtInt(preview(settings))} deal(s) da sua carteira.</p>}
          <button type="button" className={s.primary} onClick={run}>
            Rodar rotina de hoje ({fmt(today)})
          </button>
        </Panel>

        <Panel title="Log da rotina" note="Uma linha por dia rodado (mais recente primeiro).">
          {log.length === 0 ? (
            <p className={p.empty}>A rotina ainda não rodou neste navegador.</p>
          ) : (
            <div className={s.tableWrap}>
              <table className={s.table}>
                <thead>
                  <tr>
                    <th>Dia do app</th>
                    <th>Rodada por</th>
                    <th className={s.num}>Mudaram de ação</th>
                    <th className={s.num}>Movidos</th>
                    <th>Fechar · Decidir · Encerrar</th>
                  </tr>
                </thead>
                <tbody>
                  {log.slice(0, 20).map((e) => (
                    <tr key={e.id}>
                      <td>
                        {fmt(e.today)} <span className={s.sub}>{weekday(e.today)}</span>
                      </td>
                      <td>{nameOf(e.by)}</td>
                      <td className={s.num}>{fmtInt(e.changed)}</td>
                      <td className={s.num}>{fmtInt(e.moved)}</td>
                      <td>
                        {fmtInt(e.actions.fechar ?? 0)} · {fmtInt(e.actions.decidir ?? 0)} · {fmtInt(e.actions.revisar ?? 0)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Panel>

        <Panel title="Alertas personalizados" note="Cada perfil tem os seus. Os ativos aparecem no Início com os deals encontrados. Valem só para os deals que você enxerga." wide>
          <ul className={s.alerts}>
            {alerts.map((a) => {
              const n = deals.filter((d) => matchAlert(d, a)).length;
              return (
                <li key={a.id} className={a.active ? "" : s.off}>
                  <label className={s.switch}>
                    <input type="checkbox" checked={a.active} onChange={() => saveAlerts(alerts.map((x) => (x.id === a.id ? { ...x, active: !x.active } : x)))} />
                    <span className="sr-only">Ativar alerta {a.name}</span>
                  </label>
                  <div className={s.alertText}>
                    <b>{a.name}</b>
                    <span className={s.criteria}>
                      {a.action && <ActionTag action={a.action} />}
                      {a.grade && <span className={s.chip}>Nota {a.grade}</span>}
                      {a.minValue > 0 && <span className={s.chip}>≥ US$ {a.minValue.toLocaleString("pt-BR")}</span>}
                      {a.product && <span className={s.chip}>{a.product}</span>}
                      {a.agent && <span className={s.chip}>{a.agent}</span>}
                    </span>
                  </div>
                  <span className={s.count}>{fmtInt(n)} deals</span>
                  <button type="button" className={s.icon} aria-label={`Excluir alerta ${a.name}`} onClick={() => saveAlerts(alerts.filter((x) => x.id !== a.id))}>
                    <Icon name="close" size={16} />
                  </button>
                </li>
              );
            })}
          </ul>

          <form className={s.form} onSubmit={addAlert}>
            <label className={s.field}>
              <span>Nome</span>
              <input value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} placeholder="Ex.: GTK 500 para fechar" />
            </label>
            <label className={s.field}>
              <span>Ação</span>
              <select value={draft.action} onChange={(e) => setDraft({ ...draft, action: e.target.value as ActionKey | "" })}>
                <option value="">Qualquer</option>
                {ACTIONS.map((a) => (
                  <option key={a} value={a}>
                    {ACTION_META[a].label}
                  </option>
                ))}
              </select>
            </label>
            <label className={s.field}>
              <span>Nota</span>
              <select value={draft.grade} onChange={(e) => setDraft({ ...draft, grade: e.target.value as Grade | "" })}>
                <option value="">Qualquer</option>
                {GRADE_LIST.map((g) => (
                  <option key={g} value={g}>
                    {g} · {GRADE_META[g].label}
                  </option>
                ))}
              </select>
            </label>
            <label className={s.field}>
              <span>Valor mínimo (US$)</span>
              <input type="number" min={0} step={100} value={draft.minValue || ""} onChange={(e) => setDraft({ ...draft, minValue: Number(e.target.value) || 0 })} placeholder="0" />
            </label>
            <label className={s.field}>
              <span>Produto</span>
              <select value={draft.product} onChange={(e) => setDraft({ ...draft, product: e.target.value })}>
                <option value="">Qualquer</option>
                {seed.products.map((x) => (
                  <option key={x.product}>{x.product}</option>
                ))}
              </select>
            </label>
            {team && (
              <label className={s.field}>
                <span>Vendedor</span>
                <select value={draft.agent} onChange={(e) => setDraft({ ...draft, agent: e.target.value })}>
                  <option value="">Qualquer</option>
                  {agents.map((a) => (
                    <option key={a}>{a}</option>
                  ))}
                </select>
              </label>
            )}
            <button type="submit" className={s.primary}>
              <Icon name="bell" size={16} />
              Criar alerta ({fmtInt(deals.filter((d) => matchAlert(d, { ...draft, id: "x" })).length)} deals)
            </button>
          </form>
        </Panel>
      </div>
    </>
  );
}

function autoName(a: Omit<Alert, "id">) {
  const parts = [a.action ? ACTION_META[a.action].label : "", a.grade ? `nota ${a.grade}` : "", a.product, a.minValue ? `≥ US$ ${a.minValue}` : "", a.agent].filter(Boolean);
  return parts.length ? parts.join(" · ") : "Todos os deals abertos";
}

function Rule({
  title,
  text,
  suffix,
  rule,
  disabled,
  onChange,
}: {
  title: string;
  text: string;
  suffix: string;
  rule: { enabled: boolean; days: number };
  disabled: boolean;
  onChange: (patch: Partial<{ enabled: boolean; days: number }>) => void;
}) {
  return (
    <div className={`${s.rule} ${rule.enabled ? s.ruleOn : ""}`}>
      <label className={s.switch}>
        <input type="checkbox" checked={rule.enabled} disabled={disabled} onChange={() => onChange({ enabled: !rule.enabled })} />
        <span className="sr-only">Ligar regra {title}</span>
      </label>
      <div>
        <b>{title}</b>
        <p>
          {text}{" "}
          <input
            type="number"
            min={139}
            max={720}
            value={rule.days}
            disabled={disabled}
            onChange={(e) => onChange({ days: Math.max(139, Number(e.target.value) || 139) })}
            aria-label={`Dias da regra ${title}`}
            className={s.days}
          />{" "}
          {suffix}
        </p>
      </div>
    </div>
  );
}
