// PLACEHOLDER — o schema final do lead/card está sendo definido na thread
// "Definir tags dos cards e arquitetura de dados". Não construir UI em cima disto ainda.
// Fonte da verdade dos campos: ../data/processed/leads.json (gerado por ../scoring/score.py).

export type Grade = "A" | "B" | "C" | "D" | "E";

export interface Lead {
  id: string;
  grade: Grade;
  priority_rank: number; // 1..N (N = deals abertos)
  // TODO: demais campos (momento, valor, tags do card, vendedor, escritório...)
  [key: string]: unknown;
}

export interface LeadsFile {
  meta: Record<string, unknown>;
  leads: Lead[];
}
