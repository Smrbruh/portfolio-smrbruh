import type { Metadata } from "next";
import { href, identity, labels, locales, say, sections, summaries, type Locale, type Section, type SitePath, type Text } from "./locale";
import { studies } from "./work";

export const origin = (process.env.NEXT_PUBLIC_SITE_URL || identity.website).replace(/\/$/, "");
const pages = ["/", ...sections.map((section) => "/" + section), ...studies.map((study) => "/work/" + study.slug)] as SitePath[];

export const routes = locales.flatMap((locale) => pages.map((path) => ({locale,path,url:href(locale,path)})));

export function routeFor(parts: string[]) {
  return routes.find((route) => route.url === "/" + parts.join("/"));
}

const homeDescription: Text = [
  "The personal site of Bakdaulet Sotsial, a cybersecurity student, software developer and independent researcher in Kazakhstan.",
  "Личный сайт Бакдаулета Социала, студента по кибербезопасности, разработчика и независимого исследователя из Казахстана.",
  "Қазақстандағы киберқауіпсіздік студенті, бағдарламашы және тәуелсіз зерттеуші Бақдәулет Социалдың жеке сайты.",
];

export function portfolioMetadata(locale: Locale, path: SitePath): Metadata {
  const study = studies.find((item) => path === "/work/" + item.slug);
  const section = path.slice(1) as Section;
  const title = path === "/" ? identity.name : study?.name ?? say(labels[section], locale);
  const description = say(path === "/" ? homeDescription : study?.summary ?? summaries[section], locale);
  const url = href(locale, path);
  const language = { en: "en_US", ru: "ru_RU", kk: "kk_KZ" } as const;
  return {
    title,
    description,
    alternates: { canonical: url, languages: { en: href("en", path), ru: href("ru", path), kk: href("kk", path), "x-default": href("en", path) } },
    openGraph: { title, description, url, type: "website", siteName: "SMRBRUH", locale: language[locale], alternateLocale: locales.filter((item) => item !== locale).map((item) => language[item]) },
    twitter: { card: "summary", title, description },
  };
}
