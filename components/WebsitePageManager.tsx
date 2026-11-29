"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { disabledPages, normalizePageVisibility, pageVisibilityKey, type PageVisibility } from "@/lib/page-visibility";
import { notifyPageVisibilityChanged } from "@/components/PageVisibility";

export function WebsitePageManager() {
  const [flags, setFlags] = useState<PageVisibility>(disabledPages);
  const [loaded, setLoaded] = useState(false), [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  useEffect(() => {
    let current = true;
    void supabase.from("site_settings").select("value").eq("key", pageVisibilityKey).single().then(({ data, error }) => {
      if (!current) return;
      if (error) { setMessage("Unable to load page controls. Refresh and try again."); return; }
      setFlags(normalizePageVisibility(data.value)); setLoaded(true);
    });
    return () => { current = false; };
  }, []);
  async function toggle(key: keyof PageVisibility) {
    setBusy(true); setMessage("");
    try {
      // Read the latest values so toggling one page preserves the other page's setting.
      const latest = await supabase.from("site_settings").select("value").eq("key", pageVisibilityKey).single();
      if (latest.error) throw latest.error;
      const current = normalizePageVisibility(latest.data.value);
      const next = { ...current, [key]: !current[key] };
      const { data, error } = await supabase.from("site_settings").update({ value: next, updated_at: new Date().toISOString() })
        .eq("key", pageVisibilityKey).select("value").single();
      if (error) throw error;
      const saved = normalizePageVisibility(data.value);
      if (saved[key] !== next[key]) throw new Error("Page setting was not saved.");
      setFlags(saved); notifyPageVisibilityChanged();
      setMessage(`${key === "kit" ? "Kit page" : "Kit order page"} ${saved[key] ? "activated" : "deactivated"}. Website links and open pages refresh within 15 seconds.`);
    } catch (error) {
      setMessage(error && typeof error === "object" && "message" in error ? String(error.message) : "Unable to save page setting.");
    } finally { setBusy(false); }
  }
  return <section id="website-pages" aria-labelledby="website-pages-title" className="card mt-8 scroll-mt-24 p-6">
    <h2 id="website-pages-title" className="text-2xl font-black uppercase">Website Pages</h2>
    <p className="mt-3 text-sm text-neutral-600">Turn each page on or off. Inactive pages are hidden from website navigation and direct visits return to the homepage. Turning off kit orders also stops new kit requests. Existing records are retained.</p>
    <div className="mt-5 grid gap-4 sm:grid-cols-2">{(["kit", "order"] as const).map((key) => <div key={key} className="rounded-xl border p-4">
      <h3 className="font-black">{key === "kit" ? "Kit page" : "Kit order page"}</h3>
      <p className="mt-2 text-sm">{loaded ? flags[key] ? "Active" : "Inactive" : "Loading…"}</p>
      <button type="button" className="btn btn-primary mt-4" disabled={!loaded || busy} onClick={() => void toggle(key)}
        aria-label={`${flags[key] ? "Deactivate" : "Activate"} ${key === "kit" ? "kit page" : "kit order page"}`}>
        {busy ? "Saving…" : flags[key] ? "Deactivate" : "Activate"}
      </button>
    </div>)}</div>
    {message && <p role="status" className="notice mt-4">{message}</p>}
  </section>;
}
