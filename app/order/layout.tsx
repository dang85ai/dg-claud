import type { Metadata } from "next";
import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { loadPageVisibility } from "@/lib/page-visibility";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Team Kit Request",
  description: "Submit a teamwear request for Caledon United FC 2018 Girls, including sizes and customization preferences.",
  alternates: { canonical: "/order" },
  robots: { index: false, follow: true, googleBot: { index: false, follow: true } }
};

export default async function OrderLayout({ children }: { children: ReactNode }) {
  if (!(await loadPageVisibility()).order) redirect("/");
  return children;
}
