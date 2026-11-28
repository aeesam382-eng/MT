"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useT } from "@/lib/i18n";
import { supabase } from "@/lib/supabase";
import Logo from "./Logo";
import InstallButton from "./InstallButton";
import RateModal from "./RateModal";

export default function Header() {
  const { t, toggle } = useT();
  const [count, setCount] = useState(0), [avg, setAvg] = useState(null), [role, setRole] = useState(null), [me, setMe] = useState(null), [open, setOpen] = useState(false), [rate, setRate] = useState(false);
  useEffect(() => {
    const load = async () => {
      const { count } = await supabase.from("members").select("*", { count: "exact", head: true }); setCount(count || 0);
      const { data } = await supabase.from("ratings").select("stars"); if (data?.length) setAvg((data.reduce((a, r) => a + r.stars, 0) / data.length).toFixed(1));
    };
    load();
    const ch = supabase.channel("members-live").on("postgres_changes", { event: "*", schema: "public", table: "members" }, load).subscribe();
    supabase.auth.getUser().then(async ({ data }) => { if (data.user) { setMe(data.user); const { data: m } = await supabase.from("members").select("role").eq("id", data.user.id).single(); setRole(m?.role); } });
    return () => supabase.removeChannel(ch);
  }, []);
  const links = [["/play", "play"], ["/tournaments", "tournaments"], ["/tasks", "tasks"], ["/vip", "subscription"], ["/support", "support"], ["/advertisers", "advertisers"], ["/blog", "blog"]];
  const btn = "px-3 py-1.5 rounded-md text-sm hover:text-gold hover:bg-white/5 transition";
  return (<>
    <header className="fixed top-0 inset-x-0 z-50 pt-[env(safe-area-inset-top)] bg-ink/90 backdrop-blur border-b border-gold/30">
      <div className="flex items-center gap-3 px-4 h-14">
        <Link href="/"><Logo size={34} /></Link>
        <span className="hidden sm:flex items-center gap-1.5 text-xs text-neon"><i className="w-2 h-2 rounded-full bg-neon animate-pulse"/>{t("members")}: <b>{count.toLocaleString()}</b> · {t("live")}</span>
        <nav className="hidden xl:flex items-center mx-auto">{links.map(([h, k]) => <Link key={k} href={h} className={btn}>{t(k)}</Link>)}
          {role === "moderator" && <Link href="/mod" className={btn + " text-pink"}>{t("mod")}</Link>}
          {role === "manager" && <Link href="/admin" className={btn + " text-gold"}>{t("admin")}</Link>}</nav>
        <div className="flex items-center gap-2 ms-auto">
          <button onClick={() => setRate(true)} className={btn}>★ {avg ?? "–"} <span className="hidden md:inline">{t("rate")}</span></button>
          <InstallButton /><button onClick={toggle} className="px-3 py-1.5 rounded-md border border-neon/60 text-neon text-sm font-semibold">{t("lang")}</button>
          <Link href={me ? "/dashboard" : "/register"} className="px-4 py-1.5 rounded-md bg-gradient-to-b from-gold2 to-gold text-black font-bold text-sm">{me ? t("dashboard") : t("login")}</Link>
          <button className="xl:hidden text-2xl" onClick={() => setOpen(!open)} aria-label="menu">☰</button>
        </div>
      </div>
      {open && <nav className="xl:hidden flex flex-col p-3 bg-panel border-t border-gold/20">{links.map(([h, k]) => <Link key={k} href={h} onClick={() => setOpen(false)} className={btn}>{t(k)}</Link>)}
        {role === "moderator" && <Link href="/mod" className={btn}>{t("mod")}</Link>}{role === "manager" && <Link href="/admin" className={btn}>{t("admin")}</Link>}</nav>}
    </header>
    {rate && <RateModal onClose={() => setRate(false)} />}
  </>);
}
