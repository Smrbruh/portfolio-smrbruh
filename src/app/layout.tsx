import type { Metadata, Viewport } from "next";
import { origin } from "@/lib/portfolio/routes";
import "./globals.css";
import "./portfolio.css";
import "./glass.css";
import { GlassNavigation } from "@/components/glass/GlassNavigation";

export const metadata: Metadata = {
  metadataBase: new URL(origin),
  title: { default: "Bakdaulet Sotsial", template: "%s · SMRBRUH" },
  icons: { icon: "/icon.svg" },
};
export const viewport: Viewport = { themeColor: "#151515", width: "device-width", initialScale: 1 };

export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}<GlassNavigation /></body></html>;
}
