import type { Metadata, Viewport } from "next";
import "@fontsource-variable/inter-tight";
import "@fontsource/jetbrains-mono/400.css";
import "./globals.css";
import { person, summary } from "@/content";

export const metadata: Metadata = {
  title: `${person.name} — ${person.role}`,
  description: summary.statement,
  openGraph: { title: `${person.name} — ${person.role}`, description: summary.statement, type: "profile" },
};

export const viewport: Viewport = { themeColor: "#0B0C0E", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
