// Explica a regra M1 com os números do próprio config (scoring-config.json), sem texto solto.
import type { Metadata } from "next";
import { ACTION_META, GRADES, GRADE_META } from "@/components/design/meta";
import { GradeBadge } from "@/components/tags";
import { Bars, PageHeader, Panel } from "@/components/panels/ui";
import { PageHelp } from "@/components/app/PageHelp";
import p from "@/components/panels/panels.module.css";
import { buildViews, seed, type Grade, type Momento, type ValueTier } from "@/lib";
import s from "./como.module.css";

export const metadata: Metadata = { title: "Como o score funciona · Lead Scorer" };

const cfg = seed.config;
const pct = (x: number) => `${Math.round(x * 100)}%`;
const MOMENTOS: { id: Momento; label: string; rule: string }[] = [
  { id: "no_ciclo", label: "No ciclo", rule: `até ${cfg.janelaFrom - 1} dias em negociação` },
  { id: "janela", label: "Janela fechando", rule: `${cfg.janelaFrom}–${cfg.maxCycle} dias` },
  { id: "prospecting", label: "Prospecção", rule: "ainda sem data de engajamento" },
  { id: "vencido", label: "Vencido", rule: `mais de ${cfg.maxCycle} dias` },
];
const TIERS: { id: ValueTier; label: string }[] = [
  { id: "alto", label: `Alto (≥ US$ ${cfg.valueTiers.alto.toLocaleString("pt-BR")})` },
  { id: "medio", label: `Médio (US$ ${cfg.valueTiers.medio}–${cfg.valueTiers.alto.toLocaleString("pt-BR")})` },
  { id: "baixo", label: `Baixo (< US$ ${cfg.valueTiers.medio})` },
];

const open = buildViews(seed.deals, seed).filter((d) => d.grade);
const dist = GRADES.reduce((acc, g) => ({ ...acc, [g]: open.filter((d) => d.grade === g).length }), {} as Record<Grade, number>);
const cell = (m: Momento, v: ValueTier) => open.filter((d) => d.momento === m && d.valueTier === v).length;

let prev = 0;
const curve = cfg.curve.map((c) => {
  const label = c.maxAge >= 10000 ? `> ${prev} dias` : `${prev + 1}–${c.maxAge} dias`;
  prev = c.maxAge;
  return { label, value: c.chance, text: pct(c.chance), color: c.maxAge <= cfg.janelaFrom - 1 ? "var(--grade-d)" : c.maxAge <= cfg.maxCycle ? "var(--grade-b)" : "var(--grade-e)" };
});

export default function ComoFunciona() {
  return (
    <div className={s.page}>
      <PageHeader
        help={<PageHelp page="como" />}
        title="Como o score funciona"
        subtitle="Regra fixa e explicável, sem IA generativa dentro do app. A mesma regra roda no Python (análise) e no app (TypeScript), com teste de paridade nos 2.089 deals abertos."
      />

      <ol className={s.steps}>
        <li>
          <b>Momento</b> pela idade do deal (dias desde o engajamento até hoje, {cfg.today.split("-").reverse().join("/")}).
        </li>
        <li>
          <b>Valor</b> pelo preço de tabela do produto.
        </li>
        <li>
          <b>Nota A–E</b> = cruzamento momento × valor (matriz abaixo).
        </li>
        <li>
          <b>Ordem de atendimento</b> (prioridade 1º, 2º…): nota → momento → valor → receita esperada (chance × preço).
        </li>
      </ol>

      <div className={p.grid}>
        <Panel title="1. Chance de ganhar em 90 dias, pela idade" note="Backtest: pipeline reconstruído no 1º dia de cada mês (mar–out/2017). Nenhum deal foi ganho depois de 138 dias.">
          <Bars max={0.5} bars={curve} />
          <p className={p.note} style={{ marginTop: 8 }}>
            Prospecção (sem data) recebe {pct(cfg.prospectChance)}, a chance de um deal novo. É uma premissa: nenhum deal fechado tem histórico de prospecção.
          </p>
        </Panel>

        <Panel title="O que NÃO entra no score, e por quê" note="Testado nos 6.711 deals fechados.">
          <ul className={s.list}>
            <li>
              Vendedor, produto, conta, setor, região e vendedor × produto têm <b>AUC 0,48–0,51</b> (0,50 = moeda). O spread de 47%–81% em vendedor × produto é ruído
              (embaralhando ao acaso dá 45%–80%).
            </li>
            <li>Por isso esses dados aparecem no card como contexto, mas não mexem na nota.</li>
            <li>68% dos deals abertos não têm conta: vira alerta de higiene (⚑ sem conta), não penalidade.</li>
            <li>Dentro do ciclo a chance é quase plana (37%–46%): o tempo decide se o deal está vivo; o valor decide qual vem primeiro.</li>
          </ul>
        </Panel>
      </div>

      <Panel title="2 e 3. Matriz momento × valor → nota" note="Número dentro da célula = deals abertos hoje nessa combinação." wide>
        <div className={p.tableWrap}>
          <table className={`${p.table} ${s.matrix}`}>
            <thead>
              <tr>
                <th>Momento \ Valor</th>
                {TIERS.map((t) => (
                  <th key={t.id}>{t.label}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {MOMENTOS.map((m) => (
                <tr key={m.id}>
                  <td>
                    <b>{m.label}</b>
                    <br />
                    <small>{m.rule}</small>
                  </td>
                  {TIERS.map((t) => {
                    const g = cfg.matrix[`${m.id}|${t.id}`];
                    return (
                      <td key={t.id}>
                        <span className={s.cell}>
                          <GradeBadge grade={g} size="sm" /> {cell(m.id, t.id).toLocaleString("pt-BR")}
                        </span>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>

      <div className={p.grid} style={{ marginTop: 12 }}>
        <Panel title="O que cada nota quer dizer">
          <ul className={s.grades}>
            {GRADES.map((g) => (
              <li key={g}>
                <GradeBadge grade={g} size="sm" /> <b>{GRADE_META[g].label}</b> · {dist[g].toLocaleString("pt-BR")} deals
              </li>
            ))}
          </ul>
          <p className={p.note} style={{ marginTop: 8 }}>
            E é só prospecção de baixo valor (MG Special). Vencidos de valor alto ficam em C com a ação “Reativar”, para não sumirem.
          </p>
        </Panel>
        <Panel title="Palavra de ação no card" note="Cada deal aberto mostra uma ação: a iniciativa esperada do vendedor naquele momento.">
          <ul className={s.list}>
            {Object.values(ACTION_META).map((a) => (
              <li key={a.label}>
                <b>{a.label}</b>: {a.initiative} <span className={p.note}>Quando: {a.rule}.</span>
              </li>
            ))}
          </ul>
        </Panel>
        <Panel title="Resultado no backtest" note="Top 20% do pipeline em cada snapshot, prevendo ganhos nos 90 dias seguintes.">
          <ul className={s.list}>
            <li>Ordenando pelo modelo, o top 20% captura ~62% da receita que entrou (61–64%).</li>
            <li>Ordenando só por valor, ~48%. Soma ponderada 60/40: 48–61%.</li>
            <li>Win rate do top 20%: 35–50% (modelo) contra 23–32% (só valor).</li>
          </ul>
        </Panel>
        <Panel title="Limites honestos">
          <ul className={s.list}>
            <li>Dataset sintético, sem atividades, contatos ou e-mails, que seriam os sinais reais num CRM.</li>
            <li>Edições e movimentações ficam salvas só no navegador de quem editou (sem banco).</li>
            <li>A tela de acesso simula perfis para a demo, sem senha. Não é login de verdade nem segurança.</li>
          </ul>
        </Panel>
      </div>
    </div>
  );
}
