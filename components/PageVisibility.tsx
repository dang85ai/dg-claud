"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createContext, useContext, useEffect, useState, type ComponentProps, type ReactNode } from "react";
import { disabledPages, isPageEnabled, loadPageVisibility, type PageVisibility } from "@/lib/page-visibility";

const PageVisibilityContext = createContext<PageVisibility>(disabledPages);
export const usePageVisibility = () => useContext(PageVisibilityContext);

export function notifyPageVisibilityChanged() {
  window.dispatchEvent(new Event("page-visibility-changed"));
  try { localStorage.setItem("page-visibility-changed", String(Date.now())); } catch { /* Optional cross-tab refresh. */ }
}

export function PageVisibilityProvider({ children }: { children: ReactNode }) {
  const [flags, setFlags] = useState(disabledPages);
  const [loaded, setLoaded] = useState(false);
  const pathname = usePathname(), router = useRouter();
  useEffect(() => {
    let current = true;
    const refresh = () => {
      if (document.visibilityState === "hidden") return;
      void loadPageVisibility().then((next) => { if (current) { setFlags(next); setLoaded(true); } });
    };
    const storage = (event: StorageEvent) => { if (event.key === "page-visibility-changed") refresh(); };
    refresh();
    const timer = window.setInterval(refresh, 15_000);
    window.addEventListener("focus", refresh);
    window.addEventListener("page-visibility-changed", refresh);
    window.addEventListener("storage", storage);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      current = false; window.clearInterval(timer);
      window.removeEventListener("focus", refresh);
      window.removeEventListener("page-visibility-changed", refresh);
      window.removeEventListener("storage", storage);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, []);
  const unavailable = loaded && !isPageEnabled(pathname, flags);
  useEffect(() => { if (unavailable) router.replace("/"); }, [unavailable, router]);
  return <PageVisibilityContext.Provider value={flags}>{unavailable
    ? <main className="container py-12"><p>This page is currently unavailable.</p><Link href="/">Return to homepage</Link></main>
    : children}</PageVisibilityContext.Provider>;
}

export function AvailablePageLink(props: ComponentProps<typeof Link>) {
  const flags = usePageVisibility();
  const href = typeof props.href === "string" ? props.href : props.href.pathname || "";
  return isPageEnabled(href, flags) ? <Link {...props} /> : null;
}

export function AvailablePage({ href, children }: { href: string; children: ReactNode }) {
  return isPageEnabled(href, usePageVisibility()) ? children : null;
}
