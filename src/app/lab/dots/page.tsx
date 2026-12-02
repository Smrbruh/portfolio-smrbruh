import type { Metadata } from "next";
import { DotsPlayground } from "@/components/dots/DotsPlayground";

export const metadata: Metadata = {
  title: "DOTS Lab | SMRBRUH",
  description: "A real-time procedural orca study in halftone.",
  alternates: { canonical: "/lab/dots" },
  robots: { index: false, follow: true },
};

export default function DotsLabPage() {
  return <DotsPlayground />;
}
