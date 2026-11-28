import type { Metadata } from "next";
import { TeamView } from "@/components/team/TeamView";

export const metadata: Metadata = { title: "Painel do time · Lead Scorer" };

export default function TimePage() {
  return <TeamView />;
}
