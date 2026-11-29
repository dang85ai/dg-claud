import { createClient } from "npm:@supabase/supabase-js@2.95.0";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type",
  "Content-Type": "application/json; charset=utf-8",
  "Cache-Control": "no-store, max-age=0",
  "X-Content-Type-Options": "nosniff"
};
const respond = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: cors });

const validUrl = (value: unknown) => {
  if (typeof value !== "string" || value.length > 500) return null;
  try {
    const u = new URL(value);
    return u.protocol === "https:" && !u.username && !u.password ? u.toString() : null;
  } catch { return null; }
};
const validLogo = (value: unknown) => {
  if (typeof value !== "string" || value.length > 700) return null;
  if (/^\/assets\/sponsors\/[a-zA-Z0-9_./-]+\.(webp|png|jpg|jpeg)$/i.test(value) &&
      !value.includes("..")) return value;
  return validUrl(value);
};

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
  if (req.method !== "GET") return respond({ error: "Method not allowed" }, 405);
  try {
    const url = Deno.env.get("SUPABASE_URL");
    const secret = JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") || "{}").default ||
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!url || !secret) return respond({ error: "Service not configured" }, 503);

    // This deliberately publishes ONLY the approved public-facing sponsor directory.
    // Keep financial amounts and private sponsor data outside this response.
    const client = createClient(url, secret, {
      auth: { persistSession: false, autoRefreshToken: false }
    });
    const result = await client.from("sponsors")
      .select("id,name,logo_path,website_url,sponsorship_level")
      .eq("active", true).order("name", { ascending: true }).limit(80);
    if (result.error) return respond({ error: "Sponsor directory unavailable" }, 503);

    const sponsors = (result.data || []).map((entry) => ({
      id: entry.id,
      name: String(entry.name || "").slice(0, 150),
      logo_path: validLogo(entry.logo_path),
      website_url: validUrl(entry.website_url),
      sponsorship_level: String(entry.sponsorship_level || "Team Sponsor").slice(0, 100)
    })).filter((entry) => entry.name && entry.logo_path);
    return respond({ sponsors });
  } catch {
    return respond({ error: "Unable to load sponsor directory" }, 500);
  }
});

