import type { Metadata } from "next";
import { SalesView } from "@/components/reports/SalesView";

export const metadata: Metadata = { title: "Vendas · Lead Scorer" };

export default function VendasPage() {
  return <SalesView />;
}
