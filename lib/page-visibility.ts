import { SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY } from "@/lib/supabase-public";

export type PageVisibility = { kit: boolean; order: boolean };
export const disabledPages: PageVisibility = { kit: false, order: false };
export const pageVisibilityKey = "public_page_visibility";

export function normalizePageVisibility(value: unknown): PageVisibility {
  const flags = value && typeof value === "object" ? value as Record<string, unknown> : {};
  return { kit: flags.kit === true, order: flags.order === true };
}

export function isPageEnabled(href: string, flags: PageVisibility) {
  const path = href.split(/[?#]/)[0].replace(/\/$/, "");
  return path === "/kit" ? flags.kit : path === "/order" ? flags.order : true;
}

export async function loadPageVisibility(): Promise<PageVisibility> {
  try {
    const response = await fetch(`${SUPABASE_URL}/rest/v1/site_settings?key=eq.${pageVisibilityKey}&select=value`, {
      headers: { apikey: SUPABASE_PUBLISHABLE_KEY }, cache: "no-store", signal: AbortSignal.timeout(5000)
    });
    if (!response.ok) return { ...disabledPages };
    const rows = await response.json();
    return normalizePageVisibility(rows?.[0]?.value);
  } catch { return { ...disabledPages }; }
}
