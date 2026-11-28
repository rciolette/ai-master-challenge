// Ponto de entrada da camada de dados para a UI.
export * from "./types";
export { seed, TODAY } from "./data/seed";
export { buildViews } from "./scoring/view";
export { buildPersonas, findPersona, DIRECTOR } from "./auth/personas";
export * from "./auth/permissions";
export { DIFFICULTIES, LOST_REASONS, planMove } from "./data/rules";
export type { MoveInput } from "./data/rules";
export type { DealRepository, EditPatch, RepoResult } from "./data/repository";
export { LocalRepository, STORAGE_KEY } from "./data/local-repository";
