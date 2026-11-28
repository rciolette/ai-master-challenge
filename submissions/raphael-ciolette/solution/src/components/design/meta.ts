// Rótulos, ícones e cores dos tokens. Fonte: docs/app-spec/04-tags-dos-cards.md.
// As cores ficam em tokens.css (var(--grade-a) ...); os hex aqui servem só para
// a página de preview e para o teste de contraste.
import type { ActionTag, Grade, TimeTag, ValueTier } from "./types";

export const GRADES: Grade[] = ["A", "B", "C", "D", "E"];

export const GRADE_META: Record<Grade, { label: string; hex: string; cssVar: string; onVar: string }> = {
  A: { label: "Quente: fechar agora", hex: "#DC2626", cssVar: "var(--grade-a)", onVar: "var(--on-grade)" },
  B: { label: "Aquecendo", hex: "#C2410C", cssVar: "var(--grade-b)", onVar: "var(--on-grade)" },
  C: { label: "Morno", hex: "#FBBF24", cssVar: "var(--grade-c)", onVar: "var(--on-grade-c)" },
  D: { label: "Frio", hex: "#2563EB", cssVar: "var(--grade-d)", onVar: "var(--on-grade)" },
  E: { label: "Prospecção de baixo valor", hex: "#64748B", cssVar: "var(--grade-e)", onVar: "var(--on-grade)" },
};

export const TIME_META: Record<TimeTag, { icon: string; label: string; bg: string; fg: string }> = {
  em_dia: { icon: "◷", label: "Em dia", bg: "#DCFCE7", fg: "#166534" },
  atencao: { icon: "◷", label: "Atenção", bg: "#FEF9C3", fg: "#854D0E" },
  janela: { icon: "⏳", label: "Janela", bg: "#FFEDD5", fg: "#9A3412" },
  vencido: { icon: "⚠", label: "Vencido", bg: "#FEE2E2", fg: "#991B1B" },
  prospeccao: { icon: "○", label: "Prospecção", bg: "#F3F4F6", fg: "#374151" },
  ganho: { icon: "✓", label: "Ganho", bg: "#DCFCE7", fg: "#166534" },
  perdido: { icon: "✕", label: "Perdido", bg: "#E5E7EB", fg: "#374151" },
};

export const ACTION_META: Record<ActionTag, { label: string; rule: string }> = {
  fechar: { label: "Fechar", rule: "No ciclo · valor alto" },
  follow_up: { label: "Follow-up", rule: "No ciclo · valor médio" },
  cadencia: { label: "Manter cadência", rule: "No ciclo · valor baixo" },
  decidir: { label: "Decidir nesta semana", rule: "Janela fechando (106–138 dias)" },
  reativar: { label: "Reativar", rule: "Vencido · valor alto" },
  revisar: { label: "Revisar ou encerrar", rule: "Vencido · valor médio/baixo" },
  engajar: { label: "Engajar", rule: "Prospecção · valor alto/médio" },
  engajar_lote: { label: "Engajar em lote", rule: "Prospecção · valor baixo" },
};

export const VALUE_META: Record<ValueTier, { symbol: string; label: string }> = {
  alto: { symbol: "$$$", label: "Valor alto (≥ US$ 3 mil)" },
  medio: { symbol: "$$", label: "Valor médio (US$ 500–3 mil)" },
  baixo: { symbol: "$", label: "Valor baixo (< US$ 500)" },
};

// Contraste WCAG 2.1 (mesma fórmula de scoring/tags.py).
function luminance(hex: string): number {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const l = c.map((x) => (x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4));
  return 0.2126 * l[0] + 0.7152 * l[1] + 0.0722 * l[2];
}
export function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}
