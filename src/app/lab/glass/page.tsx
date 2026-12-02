import type { Metadata } from "next";
import { GlassPlayground } from "@/components/glass/GlassPlayground";

export const metadata: Metadata = {
  title: "Liquid Glass Lab",
  description: "A study of spring motion, directional refraction and elastic optical glass.",
  alternates: { canonical: "/lab/glass" },
  robots: { index: false, follow: true },
};

export default function Page() { return <GlassPlayground />; }
