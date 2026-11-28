import type { Metadata } from "next";
import "@/components/design/tokens.css";
import "./globals.css";
import { AppShell } from "@/components/app/AppShell";
import { THEME_SCRIPT } from "@/components/app/theme-script";

export const metadata: Metadata = {
  title: "Lead Scorer",
  description: "Priorização de deals abertos por momento × valor (Challenge 003)",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    // suppressHydrationWarning: o script abaixo grava data-theme no <html> antes de o React hidratar.
    <html lang="pt-BR" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body>
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
