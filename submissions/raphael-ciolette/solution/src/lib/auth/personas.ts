// Perfis do seletor "Ver como…" (sem login nem senha: simulação para a demo, não é segurança real).
import type { Office, TeamMember, User } from "../types";

export const slug = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

export const DIRECTOR: User = { id: "diretoria", name: "Diretoria", role: "director" };

/** Diretoria + 6 managers + 35 vendedores (inclui os 5 sem deals, que veem o pipeline vazio). */
export function buildPersonas(team: TeamMember[]): User[] {
  const managers = new Map<string, Office>();
  for (const t of team) if (!managers.has(t.manager)) managers.set(t.manager, t.office);
  return [
    DIRECTOR,
    ...[...managers].map(([name, office]): User => ({ id: `manager-${slug(name)}`, name, role: "manager", office })),
    ...team.map((t): User => ({ id: `seller-${slug(t.agent)}`, name: t.agent, role: "seller", office: t.office, manager: t.manager })),
  ];
}

export const findPersona = (personas: User[], id: string | null | undefined) => personas.find((p) => p.id === id);
