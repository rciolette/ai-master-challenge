import type { Metadata } from "next";
import "@/components/design/tokens.css";
import "./globals.css";
import { AppShell } from "@/components/app/AppShell";

export const metadata: Metadata = {
  title: "Lead Scorer",
  description: "Priorização de deals abertos por momento × valor (Challenge 003)",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR">
      <body>
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
