// Interface única de leitura/escrita dos deals. Hoje: LocalRepository (localStorage).
// Próximo passo documentado: SupabaseRepository com a mesma interface, se perfis precisarem ver as mesmas edições.
import type { DealEvent, DealView, Stage, User } from "../types";
import type { EditableField } from "../auth/permissions";
import type { MoveInput } from "./rules";

export type EditPatch = Partial<Record<EditableField, string | null>>;
export type RepoResult = { ok: true; deal: DealView } | { ok: false; error: string };

export interface DealRepository {
  /** Deals visíveis para o perfil, já com nota/rank recalculados. */
  list(user: User): DealView[];
  get(user: User, id: string): DealView | undefined;
  update(user: User, id: string, patch: EditPatch): RepoResult;
  move(user: User, id: string, to: Stage, input?: MoveInput): RepoResult;
  history(user: User, id: string): DealEvent[];
  /** "Resetar demo": apaga o log de edições e volta ao seed. */
  reset(): void;
  /** Avisado após cada mudança (para a UI re-renderizar). Devolve a função de cancelar. */
  subscribe(fn: () => void): () => void;
}
