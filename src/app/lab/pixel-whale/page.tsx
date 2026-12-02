import type { Metadata } from "next";
import { PixelWhalePlayground } from "@/components/pixel-whale/PixelWhalePlayground";

export const metadata: Metadata = {
  title: "PixelWhale Lab",
  description: "An independent adaptation of the MIT-licensed DeepSeek Harness PixelWhale animation.",
  alternates: { canonical: "/lab/pixel-whale" },
  robots: { index: false, follow: true },
};

export default function Page() {
  return <PixelWhalePlayground />;
}
