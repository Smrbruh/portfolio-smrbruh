import { Home } from "@/components/portfolio/Home";
import { Shell } from "@/components/portfolio/Shell";
import { portfolioMetadata } from "@/lib/portfolio/routes";

export const metadata = portfolioMetadata("en", "/");

export default function Page() {
  return <Shell locale="en"><Home locale="en" /></Shell>;
}
