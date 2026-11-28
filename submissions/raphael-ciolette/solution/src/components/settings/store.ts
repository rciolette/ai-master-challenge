"use client";
// Preferências salvas no navegador: alertas por perfil e regras da rotina diária.
import { useCallback, useEffect, useState } from "react";
import { DEFAULT_ROUTINE, type ActionTag, type DealView, type Grade, type RoutineSettings } from "@/lib";

export interface Alert {
  id: string;
  name: string;
  action: ActionTag | "";
  grade: Grade | "";
  minValue: number;
  product: string;
  agent: string;
  active: boolean;
}

const ALERTS_KEY = "lead-scorer:alerts:v1";
const ROUTINE_KEY = "lead-scorer:routine-settings:v1";

/** Sugestões para quem ainda não criou alertas. */
export const DEFAULT_ALERTS: Alert[] = [
  { id: "padrao-fechar", name: "Fechar esta semana", action: "fechar", grade: "", minValue: 0, product: "", agent: "", active: true },
  { id: "padrao-decidir", name: "Janela acabando", action: "decidir", grade: "", minValue: 0, product: "", agent: "", active: true },
  { id: "padrao-reativar", name: "Valor alto para reativar", action: "reativar", grade: "", minValue: 3000, product: "", agent: "", active: false },
];

export const matchAlert = (d: DealView, a: Alert) =>
  (d.stage === "Prospecting" || d.stage === "Engaging") &&
  (!a.action || d.actionTag === a.action) &&
  (!a.grade || d.grade === a.grade) &&
  (!a.minValue || d.listPrice >= a.minValue) &&
  (!a.product || d.product === a.product) &&
  (!a.agent || d.agent === a.agent);

function read<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}
function write(key: string, value: unknown) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* sem storage: vale só nesta aba */
  }
}

/** Alertas do perfil atual (cada login tem os seus). */
export function useAlerts(userId: string | undefined) {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  useEffect(() => {
    if (!userId) return;
    const all = read<Record<string, Alert[]>>(ALERTS_KEY, {});
    setAlerts(all[userId] ?? DEFAULT_ALERTS);
  }, [userId]);
  const save = useCallback(
    (next: Alert[]) => {
      setAlerts(next);
      if (!userId) return;
      const all = read<Record<string, Alert[]>>(ALERTS_KEY, {});
      write(ALERTS_KEY, { ...all, [userId]: next });
    },
    [userId],
  );
  return { alerts, save };
}

/** Regras da rotina diária (valem para o navegador inteiro; cada perfil só move o que pode editar). */
export function useRoutineSettings() {
  const [settings, setSettings] = useState<RoutineSettings>(DEFAULT_ROUTINE);
  useEffect(() => setSettings({ ...DEFAULT_ROUTINE, ...read<Partial<RoutineSettings>>(ROUTINE_KEY, {}) }), []);
  const save = useCallback((next: RoutineSettings) => {
    setSettings(next);
    write(ROUTINE_KEY, next);
  }, []);
  return { settings, save };
}
