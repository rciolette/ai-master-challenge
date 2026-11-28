"use client";
// Estado global do app: repositório (seed + edições no localStorage) e perfil escolhido na tela de acesso.
import { createContext, useCallback, useContext, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { LocalRepository, buildPersonas, findPersona, seed, type DealView, type User } from "@/lib";

const PERSONA_KEY = "lead-scorer:persona:v1";

interface AppState {
  repo: LocalRepository;
  personas: User[];
  user: User | null;
  setUserId: (id: string | null) => void;
  /** deals visíveis para o perfil atual (já filtrados pela regra de acesso) */
  deals: DealView[];
  /** "hoje" do app (data simulada em Configurações; padrão 2017-12-31) */
  today: string;
}

const Ctx = createContext<AppState | null>(null);

export function useApp(): AppState {
  const v = useContext(Ctx);
  if (!v) throw new Error("useApp fora do AppProvider");
  return v;
}

function readPersona(): string | null {
  try {
    return window.localStorage.getItem(PERSONA_KEY);
  } catch {
    return null;
  }
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  // Só no cliente: o localStorage não existe no servidor.
  const [repo, setRepo] = useState<LocalRepository | null>(null);
  const [userId, setUserIdState] = useState<string | null>(null);
  const personas = useMemo(() => buildPersonas(seed.team), []);

  useEffect(() => {
    setRepo(new LocalRepository(seed));
    setUserIdState(readPersona());
  }, []);

  const setUserId = useCallback((id: string | null) => {
    setUserIdState(id);
    try {
      if (id) window.localStorage.setItem(PERSONA_KEY, id);
      else window.localStorage.removeItem(PERSONA_KEY);
    } catch {
      /* sem storage: segue em memória */
    }
  }, []);

  const version = useSyncExternalStore(
    useCallback((fn: () => void) => (repo ? repo.subscribe(fn) : () => {}), [repo]),
    () => (repo ? repoVersion(repo) : 0),
    () => 0,
  );

  const user = findPersona(personas, userId) ?? null;
  const deals = useMemo(
    () => (repo && user ? repo.list(user) : []),
    // version muda a cada edição/movimentação
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [repo, user, version],
  );

  if (!repo) return <div style={{ padding: 32, fontFamily: "system-ui" }}>Carregando pipeline…</div>;
  return <Ctx.Provider value={{ repo, personas, user, setUserId, deals, today: repo.today }}>{children}</Ctx.Provider>;
}

// contador de versão por repositório (incrementa a cada emit)
const versions = new WeakMap<LocalRepository, number>();
const hooked = new WeakSet<LocalRepository>();
function repoVersion(repo: LocalRepository): number {
  if (!hooked.has(repo)) {
    hooked.add(repo);
    versions.set(repo, 0);
    repo.subscribe(() => versions.set(repo, (versions.get(repo) ?? 0) + 1));
  }
  return versions.get(repo) ?? 0;
}
