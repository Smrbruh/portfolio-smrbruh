"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { GlassDock, type GlassItem } from "./GlassDock";
import { dockRoute } from "@/lib/optics/route";
import { href, labels, languageNames, locales, say, sections } from "@/lib/portfolio/locale";

const primary = ["home", "work", "research", "about"] as const;
export const homeIcon = <svg className="eg-home-icon" aria-hidden="true" width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M3 9.5 10 3l7 6.5v7H3z M8 16.5v-5h4v5" /></svg>;

export function GlassNavigation() {
  const pathname = usePathname() ?? "/";
  const router = useRouter();
  const { locale, path, active, visible } = dockRoute(pathname);

  useEffect(() => { document.documentElement.lang = locale; }, [locale]);

  if (!visible) return null;
  const items = primary.map((section): GlassItem => {
    const target = section === "home" ? "/" : "/" + section;
    return {
      key: section, href: href(locale, target), label: say(labels[section], locale),
      current: target === path ? "page" : active === section ? "location" : undefined,
      icon: section === "home" ? homeIcon : undefined,
    };
  });
  return <GlassDock items={items} active={active} route={pathname} language={locale}
    select={(item) => { if (item.href && item.href !== pathname) router.push(item.href); }}
    indexLabel={say(labels.menu, locale)}
    navigationLabel={say(["Main navigation", "Основная навигация", "Негізгі навигация"], locale)}
    menuLabel={say(["Site index", "Разделы сайта", "Сайт бөлімдері"], locale)}
    menu={<>
      <div className="eg-directory">
        {sections.filter((section) => section !== "work" && section !== "research" && section !== "about").map((section) => {
          const target = href(locale, "/" + section);
          return <Link key={section} href={target} prefetch={false} data-eg-destination={target} data-eg-menu-target="index"
            aria-current={target === pathname ? "page" : undefined}>{say(labels[section], locale)}</Link>;
        })}
      </div>
      <div className="eg-languages">
        <span>{say(labels.language, locale)}</span>
        <div>{locales.map((language) => {
          const target = href(language, path);
          return <Link key={language} href={target} hrefLang={language} lang={language} prefetch={false}
            data-eg-destination={target} data-eg-menu-target={active} aria-label={languageNames[language]} title={languageNames[language]}
            aria-current={locale === language ? "true" : undefined}>{language.toUpperCase()}</Link>;
        })}</div>
      </div>
    </>} />;
}
