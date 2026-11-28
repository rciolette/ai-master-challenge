// Seed imutável + log de eventos no localStorage. Ao carregar: seed + eventos = estado atual → buildViews.
// Limite honesto: as edições ficam só no navegador de quem editou.
import type { Deal, DealEvent, DealView, Seed, Stage, User } from "../types";
import { buildViews } from "../scoring/view";
import { canAssignTo, canEditField, canReopen, canView, canEdit, scopeDeals, type EditableField } from "../auth/permissions";
import { ROUTINE_REASON, addDays, countActions, planRoutine, type RoutineLogEntry, type RoutineSettings } from "./routine";
import { isReopen, planMove, type MoveInput } from "./rules";
import type { DealRepository, EditPatch, RepoResult } from "./repository";

export const STORAGE_KEY = "lead-scorer:events:v1";
export const TODAY_KEY = "lead-scorer:today:v1";
export const ROUTINE_LOG_KEY = "lead-scorer:routine-log:v1";
/** autor dos movimentos automáticos no histórico */
export const ROUTINE_USER = "rotina";

type KV = Pick<Storage, "getItem" | "setItem" | "removeItem">;

/** localStorage quando existe e funciona; senão memória (SSR, aba privada, testes). */
export function defaultStorage(): KV | null {
  try {
    if (typeof window === "undefined" || !window.localStorage) return null;
    const k = "__lead_scorer_probe__";
    window.localStorage.setItem(k, "1");
    window.localStorage.removeItem(k);
    return window.localStorage;
  } catch {
    return null;
  }
}

export interface LocalRepositoryOptions {
  storage?: KV | null;
  /** relógio dos eventos (histórico). O "hoje" do negócio vem do config (2017-12-31). */
  now?: () => string;
}

export class LocalRepository implements DealRepository {
  private events: DealEvent[] = [];
  private deals: Deal[] = [];
  private views: DealView[] = [];
  private byId = new Map<string, DealView>();
  private listeners = new Set<() => void>();
  private storage: KV | null;
  private now: () => string;
  /** "hoje" simulado (Configurações). null = data do dataset (seed.config.today). */
  private simToday: string | null = null;
  private log: RoutineLogEntry[] = [];

  constructor(private seed: Seed, opts: LocalRepositoryOptions = {}) {
    this.storage = opts.storage === undefined ? defaultStorage() : opts.storage;
    this.now = opts.now ?? (() => new Date().toISOString());
    this.events = this.load();
    this.simToday = this.loadToday();
    this.log = this.loadLog();
    this.rebuild();
  }

  /** "Hoje" do app: a data simulada, ou o fim do dataset (2017-12-31). */
  get today() {
    return this.simToday ?? this.seed.config.today;
  }

  /** Fim do dataset: a data simulada nunca fica antes dela. */
  get baseToday() {
    return this.seed.config.today;
  }

  get routineLog(): RoutineLogEntry[] {
    return this.log;
  }

  /** Muda o "hoje" simulado (só para frente). Idade, chance, nota, ação e ordem são recalculadas. */
  setToday(date: string): RepoResult | { ok: true } {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || date < this.seed.config.today) return { ok: false, error: "A data do app não pode ser antes de 31/12/2017." };
    this.simToday = date === this.seed.config.today ? null : date;
    try {
      if (this.simToday) this.storage?.setItem(TODAY_KEY, this.simToday);
      else this.storage?.removeItem(TODAY_KEY);
    } catch {
      /* sem storage */
    }
    this.rebuild();
    this.emit();
    return { ok: true };
  }

  /**
   * Rotina diária: aplica as regras ligadas nos deals que o perfil pode editar e registra no log.
   * `changed` = deals que mudaram de palavra de ação (calculado por quem avançou o dia).
   */
  runRoutine(user: User, settings: RoutineSettings, changed = 0): RoutineLogEntry {
    const editable = scopeDeals(user, this.views).filter((v) => canEdit(user, v));
    const moves = planRoutine(editable, settings);
    let moved = 0;
    for (const m of moves) {
      const plan = planMove(this.rawDeal(m.id)!, "Lost", this.today, { lostReason: ROUTINE_REASON, closeNotes: m.closeNotes });
      if (plan.ok && this.commit({ ...user, id: ROUTINE_USER }, m.id, "move", plan.patch, false).ok) moved++;
    }
    if (moved) {
      this.save();
      this.rebuild();
    }
    const entry: RoutineLogEntry = {
      id: `${this.now()}-${this.log.length}`,
      today: this.today,
      at: this.now(),
      by: user.id,
      moved,
      changed,
      actions: countActions(scopeDeals(user, this.views).filter((v) => v.actionTag)),
    };
    this.log = [entry, ...this.log].slice(0, 60);
    this.saveLog();
    this.emit();
    return entry;
  }

  /** Avança o "hoje" simulado e roda a rotina (um registro por dia avançado). */
  advance(user: User, days: number, settings: RoutineSettings): RoutineLogEntry[] {
    const out: RoutineLogEntry[] = [];
    for (let i = 0; i < days; i++) {
      const before = new Map(scopeDeals(user, this.views).map((v) => [v.id, v.actionTag]));
      this.setToday(addDays(this.today, 1));
      const changed = scopeDeals(user, this.views).filter((v) => before.has(v.id) && before.get(v.id) !== v.actionTag).length;
      out.push(this.runRoutine(user, settings, changed));
    }
    return out;
  }

  list(user: User): DealView[] {
    return scopeDeals(user, this.views);
  }

  get(user: User, id: string): DealView | undefined {
    const v = this.byId.get(id);
    return v && canView(user, v) ? v : undefined;
  }

  history(user: User, id: string): DealEvent[] {
    return this.get(user, id) ? this.events.filter((e) => e.dealId === id) : [];
  }

  update(user: User, id: string, patch: EditPatch): RepoResult {
    const v = this.byId.get(id);
    if (!v || !canView(user, v)) return { ok: false, error: "Deal não encontrado." };
    if (!canEdit(user, v)) return { ok: false, error: "Seu perfil não pode editar este deal." };
    const clean: Partial<Deal> = {};
    for (const [field, raw] of Object.entries(patch) as [EditableField, string | null][]) {
      if (!canEditField(user, v, field)) return { ok: false, error: `Seu perfil não pode alterar "${field}".` };
      const val = typeof raw === "string" ? raw.trim() || null : null;
      if (field === "product" && !this.seed.products.some((p) => p.product === val))
        return { ok: false, error: "Produto inválido." };
      if (field === "agent" && (!val || !canAssignTo(user, v, val, this.seed.team)))
        return { ok: false, error: "Só é possível trocar para um vendedor do seu time." };
      if (field === "notes") clean.notes = val ?? undefined;
      else (clean as Record<string, unknown>)[field] = val;
    }
    return this.commit(user, id, "edit", clean);
  }

  move(user: User, id: string, to: Stage, input?: MoveInput): RepoResult {
    const v = this.byId.get(id);
    if (!v || !canView(user, v)) return { ok: false, error: "Deal não encontrado." };
    if (!canEdit(user, v)) return { ok: false, error: "Seu perfil não pode mover este deal." };
    if (isReopen(v.stage) && !canReopen(user, v)) return { ok: false, error: "Só o manager pode reabrir um deal fechado." };
    if (input?.product && !this.seed.products.some((p) => p.product === input.product)) return { ok: false, error: "Produto inválido." };
    const plan = planMove(this.rawDeal(id)!, to, this.today, input);
    if (!plan.ok) return plan;
    return this.commit(user, id, "move", plan.patch);
  }

  reset(): void {
    this.events = [];
    this.simToday = null;
    this.log = [];
    try {
      this.storage?.removeItem(STORAGE_KEY);
      this.storage?.removeItem(TODAY_KEY);
      this.storage?.removeItem(ROUTINE_LOG_KEY);
    } catch {
      /* storage indisponível: segue em memória */
    }
    this.rebuild();
    this.emit();
  }

  subscribe(fn: () => void): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  // ---- internos ----

  private rawDeal(id: string) {
    return this.deals.find((d) => d.id === id);
  }

  private commit(user: User, id: string, type: DealEvent["type"], patch: Partial<Deal>, persist = true): RepoResult {
    const current = this.rawDeal(id)!;
    const at = this.now();
    const changed = (Object.keys(patch) as (keyof Deal)[]).filter((f) => current[f] !== patch[f]);
    if (changed.length === 0) return { ok: true, deal: this.byId.get(id)! };
    changed.forEach((field, i) =>
      this.events.push({ id: `${at}-${this.events.length}-${i}`, dealId: id, type, field, from: current[field] ?? null, to: patch[field] ?? null, at, by: user.id }),
    );
    if (!persist) return { ok: true, deal: this.byId.get(id)! };
    this.save();
    this.rebuild();
    this.emit();
    return { ok: true, deal: this.byId.get(id)! };
  }

  private rebuild() {
    const idx = new Map(this.seed.deals.map((d, i) => [d.id, i]));
    this.deals = this.seed.deals.map((d) => ({ ...d }));
    for (const e of this.events) {
      const i = idx.get(e.dealId);
      if (i === undefined) continue; // evento de um deal que não existe mais no seed
      const d = this.deals[i] as unknown as Record<string, unknown>;
      if (e.to === null && (e.field === "lostReason" || e.field === "notes" || e.field === "difficulty" || e.field === "closeNotes")) delete d[e.field];
      else d[e.field] = e.to;
      d.updatedAt = e.at;
      d.updatedBy = e.by;
    }
    const seed = this.simToday ? { ...this.seed, config: { ...this.seed.config, today: this.simToday } } : this.seed;
    this.views = buildViews(this.deals, seed);
    this.byId = new Map(this.views.map((v) => [v.id, v]));
  }

  private loadToday(): string | null {
    try {
      const v = this.storage?.getItem(TODAY_KEY);
      return v && v > this.seed.config.today ? v : null;
    } catch {
      return null;
    }
  }

  private loadLog(): RoutineLogEntry[] {
    try {
      const raw = this.storage?.getItem(ROUTINE_LOG_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  private saveLog() {
    try {
      this.storage?.setItem(ROUTINE_LOG_KEY, JSON.stringify(this.log));
    } catch {
      /* mantém em memória */
    }
  }

  private load(): DealEvent[] {
    try {
      const raw = this.storage?.getItem(STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  private save() {
    try {
      this.storage?.setItem(STORAGE_KEY, JSON.stringify(this.events));
    } catch {
      /* cota cheia ou storage bloqueado: mantém em memória */
    }
  }

  private emit() {
    this.listeners.forEach((fn) => fn());
  }
}
