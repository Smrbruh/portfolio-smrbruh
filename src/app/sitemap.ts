import type { MetadataRoute } from "next";
import { href } from "@/lib/portfolio/locale";
import { origin, routes } from "@/lib/portfolio/routes";

export const dynamic = "force-static";
export default function sitemap(): MetadataRoute.Sitemap {
  return routes.map(({ path, url }) => ({
    url: origin + url,
    alternates: { languages: { en: origin + href("en", path), ru: origin + href("ru", path), kk: origin + href("kk", path) } },
  }));
}
