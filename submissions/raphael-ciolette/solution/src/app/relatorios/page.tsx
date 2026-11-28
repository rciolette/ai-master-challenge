import type { Metadata } from "next";
import { ReportsView } from "@/components/reports/ReportsView";

export const metadata: Metadata = { title: "Relatórios · Lead Scorer" };

export default function RelatoriosPage() {
  return <ReportsView />;
}
