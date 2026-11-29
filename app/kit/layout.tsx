import { buildPageMetadata } from "@/lib/seo";
import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { loadPageVisibility } from "@/lib/page-visibility";

export const dynamic = "force-dynamic";

export const metadata = buildPageMetadata({
  title: "Team Kit & Sizing",
  description: "Explore Caledon United FC 2018 Girls home, away and goalkeeper kits, training wear and accessories. Get sizing tips and request team kit.",
  path: "/kit",
  previewImage: { url: "/assets/social/kit-home-white-away-red-2026.jpg", width: 1200, height: 630, alt: "White home and red away Caledon United kits" }
});

export default async function RouteLayout({ children }: { children: ReactNode }) {
  if (!(await loadPageVisibility()).kit) redirect("/");
  return children;
}
