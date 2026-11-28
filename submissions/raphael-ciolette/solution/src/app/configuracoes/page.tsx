import type { Metadata } from "next";
import { SettingsView } from "@/components/settings/SettingsView";

export const metadata: Metadata = { title: "Configurações · Lead Scorer" };

export default function ConfiguracoesPage() {
  return <SettingsView />;
}
