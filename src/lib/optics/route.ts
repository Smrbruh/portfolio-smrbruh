import { locales, sections, type Locale } from "../portfolio/locale.ts";

export function dockRoute(pathname: string): { locale: Locale; path: string; active: string; visible: boolean } {
  const parts = pathname.split("/").filter(Boolean);
  const first = parts[0] as Locale | undefined;
  const locale = first && locales.includes(first) ? first : "en";
  if (first && locales.includes(first)) parts.shift();
  const section = parts[0];
  const active = !section ? "home" : ["work", "research", "about"].includes(section) ? section : "index";
  const visible = parts.length === 0 || (parts.length === 1 && sections.some((item) => item === section)) ||
    (parts.length === 2 && section === "work");
  return { locale, path: "/" + parts.join("/"), active, visible };
}
