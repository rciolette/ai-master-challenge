// Contrato de dados entre os agentes (app-spec/06-arquitetura-de-dados.md).
// Deal = dado cru (seed + edições), o único que é salvo. DealView = derivado, recalculado a cada mudança.

export type Stage = "Prospecting" | "Engaging" | "Won" | "Lost";
export type Momento = "no_ciclo" | "janela" | "vencido" | "prospecting";
export type ValueTier = "alto" | "medio" | "baixo";
export type Grade = "A" | "B" | "C" | "D" | "E";
export type TimeTag = "em_dia" | "atencao" | "janela" | "vencido" | "prospeccao" | "ganho" | "perdido";
export type ActionTag =
  | "fechar"
  | "follow_up"
  | "cadencia"
  | "decidir"
  | "reativar"
  | "revisar"
  | "engajar"
  | "engajar_lote";
export type Office = "Central" | "East" | "West";
export type Role = "seller" | "manager" | "director";
/** Como o vendedor avaliou o fechamento (ganho ou perda). */
export type Difficulty = "facil" | "media" | "dificil";

/** Datas sempre em ISO `YYYY-MM-DD`. */
export interface Deal {
  id: string;
  agent: string;
  product: string;
  account: string | null;
  stage: Stage;
  engageDate: string | null;
  closeDate: string | null;
  closeValue: number | null;
  /** objeção principal da perda */
  lostReason?: string;
  notes?: string;
  /** registrados pelo vendedor ao fechar (ganho ou perda) */
  difficulty?: Difficulty;
  closeNotes?: string;
  updatedAt?: string;
  updatedBy?: string;
}

export interface DealView extends Deal {
  manager: string;
  office: Office;
  sector: string | null;
  listPrice: number;
  /** dias desde engageDate até "hoje" (ou até closeDate, se fechado); null em Prospecting */
  ageDays: number | null;
  /** chance de ganhar em 90 dias. Won = 1, Lost = 0 */
  chance: number;
  /** chance × preço de tabela (aberto); close_value (Won); 0 (Lost). Sem arredondar. */
  expectedValue: number;
  momento: Momento | null; // null em Won/Lost
  valueTier: ValueTier;
  grade: Grade | null; // null em Won/Lost
  /** 1..N entre os deals abertos do pipeline inteiro (não muda com o filtro de perfil) */
  rank: number | null;
  /** 0–100, receita esperada em escala log (mesma do score.py) */
  priorityScore: number | null;
  cardName: string;
  timeTag: TimeTag;
  /** texto da pílula de prazo, sem ícone (o ícone é da UI) */
  timeText: string;
  actionTag: ActionTag | null;
  hygiene: { semConta: boolean };
  reasons: string[];
}

export interface User {
  id: string;
  name: string;
  role: Role;
  office?: Office;
  /** para seller: o manager dele */
  manager?: string;
}

export interface DealEvent {
  id: string;
  dealId: string;
  type: "move" | "edit";
  field: keyof Deal;
  from: unknown;
  to: unknown;
  at: string; // ISO datetime
  by: string; // User.id
}

export interface ScoringConfig {
  today: string;
  horizonDays: number;
  maxCycle: number;
  janelaFrom: number;
  curve: { maxAge: number; chance: number }[];
  prospectChance: number;
  valueTiers: { alto: number; medio: number };
  evMin: number;
  evMax: number;
  /** chave `${Momento}|${ValueTier}` */
  matrix: Record<string, Grade>;
  momentoOrder: Record<Momento, number>;
  palette: Record<Grade, string>;
  gradeLabels: Record<Grade, string>;
  contextMinDeals: number;
}

export interface TeamMember {
  agent: string;
  manager: string;
  office: Office;
}

export interface Product {
  product: string;
  series: string;
  listPrice: number;
}

export interface Account {
  account: string;
  sector: string;
  yearEstablished: number;
  revenue: number;
  employees: number;
  officeLocation: string;
  subsidiaryOf: string | null;
}

/** Dados de referência imutáveis que o score precisa. */
export interface Seed {
  deals: Deal[];
  team: TeamMember[];
  products: Product[];
  accounts: Account[];
  config: ScoringConfig;
}
