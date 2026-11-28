"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useT } from "@/lib/i18n";
import { supabase } from "@/lib/supabase";
import GoldBackground from "@/components/GoldBackground";
import Avatar from "@/components/Avatar";
export default function Dashboard() {
  const { t } = useT(), router = useRouter();
  const [m, setM] = useState(null), [done, setDone] = useState(0), [rank, setRank] = useState("–"), [notifs, setNotifs] = useState([]);
  useEffect(() => { (async () => {
    const { data: { user } } = await supabase.auth.getUser(); if (!user) return router.push("/register");
    const { data } = await supabase.from("members").select("*").eq("id", user.id).single(); setM(data);
    const c = await supabase.from("task_submissions").select("*", { count: "exact", head: true }).eq("member_id", user.id).eq("status", "approved"); setDone(c.count || 0);
    const r = await supabase.rpc("my_rank"); if (r.data) setRank("#" + r.data);
    await supabase.rpc("vip_check_me");
    const n = await supabase.from("notifications").select("*").eq("member_id", user.id).order("created_at", { ascending: false }).limit(10); setNotifs(n.data || []);
    supabase.channel("notifs").on("postgres_changes", { event: "INSERT", schema: "public", table: "notifications", filter: `member_id=eq.${user.id}` }, p => setNotifs(x => [p.new, ...x])).subscribe();
  })(); }, []);
  if (!m) return null;
  const vip = m.vip_until && new Date(m.vip_until) > new Date();
  const stat = (l, v) => <div className="bg-panel rounded-xl p-4 border border-white/10"><p className="text-white/60 text-sm">{l}</p><p className="text-2xl font-bold text-gold">{v}</p></div>;
  const box = "bg-panel rounded-xl p-5 border border-white/10";
  return (<main className="relative max-w-5xl mx-auto p-5 space-y-5">{vip && <GoldBackground />}
    <div className="flex items-center gap-4"><Avatar url={m.avatar_url} size={64} vip={vip} /><div><h1 className="text-xl font-bold">{m.username} {vip && <span className="vip-badge text-xs ms-1">♛ {t("vipBadge")}</span>}</h1><p className="text-neon text-sm">{t("tmid")}: {m.tm_id}</p></div>
      <Link href="/profile" className="ms-auto px-4 py-2 rounded-md border border-gold text-gold text-sm">{t("profile")}</Link></div>
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">{stat(t("points"), m.points)}{stat(t("tasksDone"), done)}{stat(t("rank"), rank)}{stat(t("level"), m.level)}</div>
    <div className="flex flex-wrap gap-3"><Link href="/chat" className="px-4 py-2 rounded-md bg-neon/10 border border-neon text-neon">{t("publicChat")}</Link><Link href="/chat?private=1" className="px-4 py-2 rounded-md bg-pink/10 border border-pink text-pink">{t("privateChat")}</Link><Link href="/redeem" className="px-4 py-2 rounded-md bg-gold text-black font-bold">{t("redeem")}</Link></div>
    <div className="grid md:grid-cols-2 gap-4">
      <div className={box}><h2 className="font-bold mb-2">{t("notifications")}</h2>{notifs.length ? notifs.map(n => <p key={n.id} className="text-sm py-1 border-b border-white/5">{n.text}</p>) : <p className="text-white/50 text-sm">{t("noNotif")}</p>}</div>
      <div className={box}><h2 className="font-bold mb-2">{t("dailyTasks")}</h2><Link href="/tasks" className="text-neon underline">{t("goTasks")}</Link></div>
      <div className={box}><h2 className="font-bold mb-2">{t("availT")}</h2><Link href="/tournaments" className="text-neon underline">{t("tournamentsPage")}</Link></div>
    </div></main>);
}
