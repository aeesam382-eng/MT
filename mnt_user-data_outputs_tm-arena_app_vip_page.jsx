"use client";
import { useEffect, useState } from "react";
import { useT } from "@/lib/i18n";
import { supabase } from "@/lib/supabase";
import GoldBackground from "@/components/GoldBackground";
import Logo from "@/components/Logo";
const fill = (s, o) => Object.entries(o).reduce((a, [k, v]) => a.replaceAll(`{${k}}`, v), s);
export default function Vip() {
  const { t, lang } = useT();
  const [plans, setPlans] = useState([]), [st, setSt] = useState(null), [me, setMe] = useState(null), [seller, setSeller] = useState(""), [msg, setMsg] = useState(""), [, tick] = useState(0);
  const load = async () => {
    setPlans((await supabase.from("vip_plans").select("*").eq("active", true).order("sort")).data || []);
    setSeller((await supabase.from("app_settings").select("seller_contact").eq("id", 1).single()).data?.seller_contact || "");
    const { data: { user } } = await supabase.auth.getUser();
    if (user) { setMe((await supabase.from("members").select("tm_id,username").eq("id", user.id).single()).data); await supabase.rpc("vip_check_me"); setSt((await supabase.rpc("vip_status")).data); }
  };
  useEffect(() => { load(); const i = setInterval(() => tick(x => x + 1), 1000); return () => clearInterval(i); }, []);
  const order = async p => { if (!me) { location.href = "/register"; return; } const { error } = await supabase.rpc("request_vip", { p_plan: p.id }); setMsg(error ? (/seller/i.test(error.message) ? t("sellerNone") : error.message) : ""); load(); };
  const cancel = async () => { await supabase.rpc("cancel_vip_request"); load(); };
  const pend = st?.pending, pplan = pend && plans.find(p => p.id === pend.plan_id);
  const link = () => { if (!pend || !seller) return "#"; const txt = fill(t("waMsg"), { plan: (lang === "ar" ? pplan?.name_ar : pplan?.name_en) || "VIP", price: pend.price, id: me?.tm_id || "" });
    return /^https?:\/\//.test(seller) ? seller : `https://wa.me/${seller.replace(/\D/g, "")}?text=${encodeURIComponent(txt)}`; };
  const intro = plans.find(p => p.intro), rec = plans.find(p => !p.intro), ms = st?.until ? new Date(st.until) - Date.now() : 0, pad = n => String(n).padStart(2, "0");
  const perks = ["perkX3", "perkT", "perkLook", "perkBadge", "perkExp"];
  return (<main className="relative max-w-4xl mx-auto p-5"><GoldBackground />
    <div className="text-center py-6"><div className="flex justify-center"><Logo size={72} text={false} /></div>
      <h1 className="font-display text-4xl font-black vip-name mt-2">{t("vipPageT")}</h1>
      {intro && rec && <p className="text-gold2 mt-2">{fill(t("vipOffer"), { a: Number(intro.price), b: intro.days, c: Number(rec.price), d: rec.days })}</p>}</div>
    {st?.active && <div className="vip-glow rounded-2xl p-5 mb-6 bg-black/70 border border-gold text-center"><span className="vip-badge">♛ {t("vipActive")}</span>
      <p className="mt-2">{t("expiresOn")}: <b className="text-gold">{new Date(st.until).toLocaleDateString()}</b></p>
      <p className="text-3xl font-mono text-gold2 mt-1">{Math.floor(ms / 864e5)}d {pad(Math.floor(ms / 36e5) % 24)}:{pad(Math.floor(ms / 6e4) % 60)}:{pad(Math.floor(ms / 1e3) % 60)}</p></div>}
    {pend && <div className="rounded-2xl p-5 mb-6 bg-black/70 border border-gold/60 text-center space-y-3"><p>{fill(t("orderPending"), { n: pend.id })}</p>
      <div className="flex justify-center gap-3 flex-wrap"><a href={link()} target="_blank" rel="noopener noreferrer" className="px-5 py-2 rounded-md bg-gold text-black font-bold">{t("openSeller")}</a><button onClick={cancel} className="px-5 py-2 rounded-md border border-pink text-pink">{t("cancelReq")}</button></div></div>}
    {msg && <p className="text-pink text-center mb-3">{msg}</p>}
    <div className="grid md:grid-cols-2 gap-6 mt-4">{plans.map(p => { const used = p.intro && st?.used, off = !!pend || used;
      return (<div key={p.id} className="vip-glow relative rounded-2xl p-6 bg-black/70 border-2 border-gold text-center">
        <span className="absolute -top-3 inset-x-0 mx-auto w-fit px-3 py-0.5 rounded-full bg-gold text-black text-xs font-black">{p.intro ? t("firstOnly") : t("popular")}</span>
        <h2 className="font-display text-gold text-xl mt-2">{lang === "ar" ? p.name_ar : p.name_en}</h2>
        <p className="text-5xl font-black vip-name my-3">€{Number(p.price)}</p><p className="text-white/70">{fill(t("perDays"), { d: p.days })}</p>
        <button disabled={off} onClick={() => order(p)} className="mt-5 w-full py-3 rounded-md bg-gradient-to-b from-gold2 to-gold text-black font-black disabled:opacity-40">{used ? t("usedIntro") : st?.active ? t("renewV") : t("subNow")}</button></div>); })}</div>
    <p className="text-center text-sm text-white/60 mt-5">{t("payFlow")}</p>
    <div className="rounded-2xl p-5 mt-6 bg-black/60 border border-gold/30"><h2 className="font-display text-gold mb-2">{t("perksT")}</h2>{perks.map(k => <p key={k} className="text-sm py-0.5">✔ {t(k)}</p>)}<p className="text-xs text-white/50 mt-2">{t("vipMore")}</p></div>
  </main>);
}
