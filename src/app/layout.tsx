import type { Metadata, Viewport } from "next";
import "@fontsource-variable/geist";
import "@fontsource-variable/geist-mono";
import "./globals.css";
import { person, summary } from "@/content";

export const metadata: Metadata = {
  title: `${person.name}, ${person.role}`,
  description: summary.statement,
  openGraph: { title: `${person.name}, ${person.role}`, description: summary.statement, type: "profile" },
};

export const viewport: Viewport = { themeColor: "#1B1A19", width: "device-width", initialScale: 1, viewportFit: "cover" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        {children}
        <noscript><style>{".text-version.sr-only{position:static;width:auto;height:auto;margin:0 auto;padding:96px 24px 120px;clip:auto;white-space:normal;overflow:visible}.stage,.track{display:none}"}</style></noscript>
      </body>
    </html>
  );
}
