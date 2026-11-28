// Regra única de acesso (app-spec/05): vendedor → próprios deals; manager → seu time; diretoria → tudo, só leitura.
import type { Deal, Stage, TeamMember, User } from "../types";

/** Precisa só do vendedor e do manager do deal (DealView já traz os dois). */
export type Scoped = Pick<Deal, "agent"> & { manager: string };

export function canView(user: User, deal: Scoped): boolean {
  switch (user.role) {
    case "director":
      return true;
    case "manager":
      return deal.manager === user.name;
    case "seller":
      return deal.agent === user.name;
  }
}

/** Filtro aplicado antes de entregar os deals à UI (kanban, painéis). */
export const scopeDeals = <T extends Scoped>(user: User, deals: T[]): T[] =>
  user.role === "director" ? deals : deals.filter((d) => canView(user, d));

/** Diretoria só lê. Vendedor e manager editam o que veem. */
export const canEdit = (user: User, deal: Scoped) => user.role !== "director" && canView(user, deal);

/** Campos editáveis no drawer. `agent` só o manager (e só dentro do time). */
export type EditableField = "account" | "product" | "notes" | "agent";
export function canEditField(user: User, deal: Scoped, field: EditableField): boolean {
  if (!canEdit(user, deal)) return false;
  return field === "agent" ? user.role === "manager" : true;
}

export function canAssignTo(user: User, deal: Scoped, newAgent: string, team: TeamMember[]): boolean {
  return canEditField(user, deal, "agent") && team.some((t) => t.agent === newAgent && t.manager === user.name);
}

/** Reabrir Won/Lost: só manager. */
export const canReopen = (user: User, deal: Scoped & { stage: Stage }) =>
  user.role === "manager" && canView(user, deal) && (deal.stage === "Won" || deal.stage === "Lost");

/** Filtros de escritório/manager/vendedor ficam ocultos para o vendedor. */
export const showsTeamFilters = (user: User) => user.role !== "seller";
