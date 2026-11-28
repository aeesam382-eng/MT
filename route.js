import { NextResponse } from "next/server";
import { db, requireManager } from "@/lib/manager";
import { claude, context, stats } from "@/lib/claude";
export const dynamic = "force-dynamic";
const RPC = ["prepare_uc_batch", "approve_uc_batch", "reject_uc_batch", "mark_batch_paid", "create_tournament", "set_result", "confirm_vip_order", "reject_vip_order", "grant_vip", "cancel_vip"];
const cnt = async q => (await q).count || 0, fail = (m, s = 400) => NextResponse.json({ error: m }, { status: s });
export async function POST(req) {
  if (!await requireManager().catch(() => false)) return fail("unauthorized", 401);
  const b = await req.json().catch(() => ({})), sb = db(), ok = d => NextResponse.json(d ?? { ok: true });
  const skills = async () => Object.fromEntries(((await sb.from("claude_skills").select("key,enabled")).data || []).map(s => [s.key, s.enabled]));
  try {
    switch (b.action) {
      case "overview": return ok({
        members: await cnt(sb.from("members").select("*", { count: "exact", head: true })),
        pendingTasks: await cnt(sb.from("task_submissions").select("*", { count: "exact", head: true }).eq("status", "pending")),
        pendingUc: await cnt(sb.from("uc_requests").select("*", { count: "exact", head: true }).in("status", ["pending", "batched"])),
        alerts: await cnt(sb.from("security_alerts").select("*", { count: "exact", head: true }).eq("read", false)), pendingVip: await cnt(sb.from("vip_orders").select("*", { count: "exact", head: true }).eq("status", "pending")), apiKey: !!process.env.ANTHROPIC_API_KEY });
      case "uc_list": { const { data: bt } = await sb.from("uc_batches").select("*").order("id", { ascending: false }).limit(5); let reqs = [];
        if (bt?.length) reqs = (await sb.from("uc_requests").select("*, member:members(username,tm_id)").in("batch_id", bt.map(x => x.id))).data || []; return ok({ batches: bt || [], reqs }); }
      case "rpc": { if (!RPC.includes(b.fn)) return fail("not allowed"); const { data, error } = await sb.rpc(b.fn, b.args || {}); if (error) throw new Error(error.message); return ok({ data }); }
      case "settings_get": return ok({ s: (await sb.from("app_settings").select("*").eq("id", 1).single()).data });
      case "settings_save": { const p = {}, v = b.v || {};
        for (const k of ["youtube", "kick", "facebook", "tiktok"]) if (v[k] !== undefined) { if (!/^(https?:\/\/|#)/.test(v[k])) return fail(k + ": link must start with https://"); p[k] = v[k]; }
        if (v.tz !== undefined) { try { new Intl.DateTimeFormat("en", { timeZone: v.tz }); } catch { return fail("Invalid timezone"); } p.tz = v.tz; }
        if (v.seller_contact !== undefined) { if (v.seller_contact !== "" && !/^(\+?\d{7,15}|https:\/\/\S+)$/.test(v.seller_contact)) return fail("Seller contact: use a phone number with country code, or an https link"); p.seller_contact = v.seller_contact; }
        if (v.min_lives !== undefined) { const m = parseInt(v.min_lives); if (!(m >= 0 && m <= 7)) return fail("Lives per week must be 0-7"); p.min_lives = m; }
        const { error } = await sb.from("app_settings").update(p).eq("id", 1); if (error) throw new Error(error.message); return ok(); }
      case "tournaments": return ok({ list: (await sb.from("tournaments").select("*, entries:tournament_entries(member_id,placement,prize_points,member:members(username,tm_id))").neq("status", "finished").order("id", { ascending: false })).data || [] });
      case "tournament_finish": await sb.from("tournaments").update({ status: "finished" }).eq("id", b.id); return ok();
      case "vip_overview": {
        const plans = (await sb.from("vip_plans").select("*").order("sort")).data || [];
        const orders = (await sb.from("vip_orders").select("*, member:members(username,tm_id), plan:vip_plans(name_en)").eq("status", "pending").order("id")).data || [];
        const active = (await sb.from("members").select("id,username,tm_id,vip_until").gt("vip_until", new Date().toISOString()).order("vip_until")).data || [];
        const paid = (await sb.from("vip_orders").select("price,confirmed_at").eq("status", "confirmed").limit(10000)).data || [];
        const m0 = new Date(); m0.setUTCDate(1); m0.setUTCHours(0, 0, 0, 0); const sum = a => Math.round(a.reduce((s, x) => s + Number(x.price), 0) * 100) / 100;
        return ok({ plans, orders, active, revenue: { total: sum(paid), month: sum(paid.filter(x => new Date(x.confirmed_at) >= m0)), count: paid.length }, seller: (await sb.from("app_settings").select("seller_contact").eq("id", 1).single()).data?.seller_contact || "" }); }
      case "vip_plan_save": { const price = Number(b.price), days = parseInt(b.days);
        if (!(price > 0 && price <= 1000)) return fail("Price must be between 0 and 1000"); if (!(days >= 1 && days <= 3650)) return fail("Days must be 1-3650");
        const { error } = await sb.from("vip_plans").update({ price, days, active: !!b.active }).eq("id", b.id); if (error) throw new Error(error.message); return ok(); }
      case "alerts": return ok({ alerts: (await sb.from("security_alerts").select("*").order("id", { ascending: false }).limit(50)).data || [] });
      case "alerts_read": await sb.from("security_alerts").update({ read: true }).eq("read", false); return ok();
      case "skills": return ok({ skills: (await sb.from("claude_skills").select("*").order("key")).data || [] });
      case "skill_set": await sb.from("claude_skills").update({ enabled: !!b.enabled }).eq("key", b.key); return ok();
      case "videos": return ok({ videos: (await sb.from("videos").select("*").order("id", { ascending: false }).limit(50)).data || [] });
      case "video_add": { if (!b.title?.trim() || !/^https:\/\//.test(b.url || "")) return fail("Title and an https:// link are required"); await sb.from("videos").insert({ title: b.title.trim().slice(0, 150), url: b.url }); return ok(); }
      case "videos_publish_all": { const { data } = await sb.from("videos").update({ status: "published", published_at: new Date().toISOString() }).eq("status", "draft").select("id"); return ok({ count: data?.length || 0 }); }
      case "report_latest": return ok({ report: (await sb.from("daily_reports").select("*").order("id", { ascending: false }).limit(1)).data?.[0] || null });
      case "report": { const st = await stats(sb), on = await skills(); let summary = null;
        if (on.daily_report) summary = await claude(`Write a short daily report for the manager (what happened, what needs attention, 3 suggestions) from these last-24h numbers:\n<member_data>${JSON.stringify(st)}</member_data>`, 700);
        const { data } = await sb.from("daily_reports").insert({ stats: st, summary }).select().single(); return ok({ report: data }); }
      case "ask": { const q = String(b.q || "").trim().slice(0, 2000); if (!q) return fail("Empty question"); const on = await skills();
        const ctx = await context(sb, on); return ok({ text: await claude(`Manager question: ${q}\n\nSkills ON: ${Object.keys(on).filter(k => on[k]).join(", ") || "none"}\n<member_data>${JSON.stringify(ctx)}</member_data>`) }); }
      default: return fail("unknown action");
    }
  } catch (e) { return fail(e.message, 500); }
}
