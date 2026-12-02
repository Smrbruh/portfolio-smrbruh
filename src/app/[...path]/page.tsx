import { notFound } from "next/navigation";
import { PortfolioPage } from "@/components/portfolio/PortfolioPage";
import { portfolioMetadata, routeFor, routes } from "@/lib/portfolio/routes";

type Props = { params: Promise<{ path: string[] }> };
export const dynamicParams = false;

export function generateStaticParams() {
  return routes.filter((route) => route.url !== "/").map((route) => ({ path: route.url.slice(1).split("/") }));
}

export async function generateMetadata({ params }: Props) {
  const route = routeFor((await params).path);
  if (!route) notFound();
  return portfolioMetadata(route.locale, route.path);
}

export default async function Page({ params }: Props) {
  const route = routeFor((await params).path);
  if (!route) notFound();
  return <PortfolioPage locale={route.locale} path={route.path} />;
}
