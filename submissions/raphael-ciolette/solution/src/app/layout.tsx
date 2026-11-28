import type { Metadata } from "next";
import { IBM_Plex_Sans } from "next/font/google";
import "@/components/design/tokens.css";
import "./globals.css";
import { AppShell } from "@/components/app/AppShell";
import { THEME_SCRIPT } from "@/components/app/theme-script";

// Fonte da identidade Navy Executivo (docs/identidade-visual.md); tokens.css usa var(--font-plex).
const plex = IBM_Plex_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
  variable: "--font-plex",
});

export const metadata: Metadata = {
  title: "Lead Scorer",
  description: "Priorização de deals abertos por momento × valor (Challenge 003)",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    // suppressHydrationWarning: o script abaixo grava data-theme no <html> antes de o React hidratar.
    <html lang="pt-BR" className={plex.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body>
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
