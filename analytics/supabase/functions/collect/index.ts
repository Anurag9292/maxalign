// Receives batched visitor events from maxaligndental.com (public/assets/track.js) and stores them.
// Deployed with verify_jwt=false because browsers post here anonymously via the site's /api/collect rewrite.
import { createClient } from "npm:@supabase/supabase-js@2";

const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, {
  auth: { persistSession: false },
});

const TYPES = new Set(["page_view", "section_view", "scroll", "click", "booking_start", "booking_request", "page_leave", "page_hide"]);
const ID = /^[0-9a-f]{12,40}$/;
const AD_KEYS = ["gclid", "gbraid", "wbraid", "utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content"];
const str = (v: unknown, n: number) => (typeof v === "string" ? v.slice(0, n) : null);
const cors = { "Access-Control-Allow-Origin": "https://www.maxaligndental.com" };

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: { ...cors, "Access-Control-Allow-Headers": "content-type" } });
  if (req.method !== "POST") return new Response("method", { status: 405 });
  const raw = await req.text();
  if (raw.length > 64_000) return new Response("too large", { status: 413 });
  let p: any;
  try { p = JSON.parse(raw); } catch { return new Response("bad json", { status: 400 }); }
  if (!p || !ID.test(p.vid) || !ID.test(p.sid) || !ID.test(p.pid) || !Array.isArray(p.ev)) return new Response("bad", { status: 400 });
  const path = str(p.path, 200) ?? "/";
  if (!path.startsWith("/")) return new Response("bad path", { status: 400 });

  const rows = p.ev.slice(0, 200).filter((e: any) => e && TYPES.has(e.t)).map((e: any) => {
    const ts = Number(e.ts);
    const d = e.d && typeof e.d === "object" ? e.d : {};
    const data = JSON.stringify(d).length > 4000 ? {} : d;
    return {
      sid: p.sid, vid: p.vid, pid: p.pid, path, type: e.t,
      client_ts: Number.isFinite(ts) && Math.abs(ts - Date.now()) < 864e5 ? new Date(ts).toISOString() : new Date().toISOString(),
      ms: Number.isFinite(Number(e.ms)) ? Math.max(0, Math.min(2e9, Math.round(Number(e.ms)))) : null,
      data,
    };
  });
  if (!rows.length) return new Response(null, { status: 204, headers: cors });

  const start = rows.find((r: any) => r.type === "page_view" && r.data.session_start);
  const h = req.headers;
  const city = h.get("x-vercel-ip-city");
  const sess: Record<string, unknown> = {
    sid: p.sid, vid: p.vid, landing_path: path,
    referrer: str(start?.data.ref, 500), device: str(start?.data.device, 20),
    country: str(h.get("x-vercel-ip-country"), 8), city: city ? decodeURIComponent(city).slice(0, 80) : null,
  };
  if (start) for (const k of AD_KEYS) sess[k] = str(start.data[k], 200);
  // First batch of a session creates its row; later batches never overwrite the landing details.
  const { error: se } = await db.from("visit_sessions").upsert(sess, { onConflict: "sid", ignoreDuplicates: true });
  if (se) console.error(se.message);
  const { error } = await db.from("visit_events").insert(rows);
  if (error) { console.error(error.message); return new Response("db", { status: 500, headers: cors }); }
  return new Response(null, { status: 204, headers: cors });
});
