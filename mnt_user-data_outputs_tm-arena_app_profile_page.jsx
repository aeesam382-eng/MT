"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useT } from "@/lib/i18n";
import { supabase } from "@/lib/supabase";
import Banner, { PRESETS } from "@/components/Banner";
import Avatar from "@/components/Avatar";
export default function Profile() {
  const { t } = useT(), router = useRouter(), bannerInput = useRef(), avatarInput = useRef();
  const [m, setM] = useState(null), [edit, setEdit] = useState(false), [name, setName] = useState(""), [msg, setMsg] = useState(""), [copied, setCopied] = useState(false), [pubg, setPubg] = useState("");
  useEffect(() => { (async () => {
    const { data: { user } } = await supabase.auth.getUser(); if (!user) return router.push("/register");
    const { data } = await supabase.from("members").select("*").eq("id", user.id).single(); setM(data); setName(data.username); setPubg(data.pubg_id || "");
  })(); }, []);
  if (!m) return null;
  const vip = m.vip_until && new Date(m.vip_until) > new Date();
  // saves instantly to the database and updates the screen
  const save = async (patch) => {
    const n = { username: m.username, avatar_url: m.avatar_url, banner_url: m.banner_url, pubg_id: m.pubg_id, ...patch };
    const { error } = await supabase.rpc("update_my_profile", { p_username: n.username, p_pubg: n.pubg_id, p_avatar: n.avatar_url, p_banner: n.banner_url });
    if (error) return setMsg(error.message); setM({ ...m, ...n }); setMsg(t("saved"));
  };
  const upload = async (file, bucket, key) => {
    if (!file) return; if (file.size > 5 * 1024 * 1024) return setMsg("Max 5 MB");
    const path = `${m.id}/${bucket}-${Date.now()}`;
    const up = await supabase.storage.from(bucket).upload(path, file, { upsert: true }); if (up.error) return setMsg(up.error.message);
    save({ [key]: supabase.storage.from(bucket).getPublicUrl(path).data.publicUrl });
  };
  const copy = () => { navigator.clipboard.writeText(m.tm_id); setCopied(true); setTimeout(() => setCopied(false), 1500); };
  const b = "px-3 py-1.5 rounded-md text-sm border";
  return (<main className="max-w-3xl mx-auto p-4">
    <div className={`bg-panel rounded-xl border border-gold/30 overflow-hidden ${vip ? "vip-glow" : ""}`}>
      <div className="relative"><Banner value={m.banner_url} vip={vip} />
        <div className="absolute top-2 end-2 flex gap-2 flex-wrap justify-end">
          <button className={b + " bg-black/60 border-gold text-gold"} onClick={() => bannerInput.current.click()}>{t("changeBanner")}</button>
          {m.banner_url && <button className={b + " bg-black/60 border-pink text-pink"} onClick={() => save({ banner_url: null })}>{t("delBanner")}</button>}
        </div>
        <input ref={bannerInput} type="file" accept="image/*" hidden onChange={e => upload(e.target.files[0], "banners", "banner_url")} /></div>
      <div className="px-5 pb-5 -mt-12">
        <div className="relative w-fit"><Avatar url={m.avatar_url} size={104} vip={vip} />
          <button onClick={() => avatarInput.current.click()} title={t("changePhoto")} className="absolute bottom-0 end-0 w-8 h-8 rounded-full bg-gold text-black">✎</button>
          <input ref={avatarInput} type="file" accept="image/*" hidden onChange={e => upload(e.target.files[0], "avatars", "avatar_url")} /></div>
        <h1 className={`text-2xl font-bold mt-2 ${vip ? "vip-name" : ""}`}>{m.username} {vip && <span className="vip-badge text-sm">♛ {t("vipBadge")}</span>}</h1>
        <p className="mt-1 flex items-center gap-2"><span className="text-neon">{t("tmid")}: <b>{m.tm_id}</b></span><button onClick={copy} className={b + " border-neon text-neon"}>{copied ? t("copied") : t("copyId")}</button></p>
        <p className="text-white/70 mt-1">{t("pubgId")}: <b>{m.pubg_id || "—"}</b></p>
        <p className="text-white/70 mt-2">{t("level")}: {m.level} · {t("points")}: {m.points}</p>
        <p className="text-xs text-white/40 mt-1">{t("bannerHint")}</p>
        <div className="mt-4"><p className="text-sm mb-2">{t("ready")}</p><div className="flex gap-2 flex-wrap">{PRESETS.map((g, i) => <button key={i} onClick={() => save({ banner_url: "preset:" + i })} className="w-20 h-8 rounded border border-white/20" style={{ background: g }} />)}</div></div>
        <div className="mt-4">{!edit ? <button className={b + " border-gold text-gold"} onClick={() => setEdit(true)}>{t("edit")}</button> :
          <div className="space-y-2 max-w-sm"><input value={name} onChange={e => setName(e.target.value)} placeholder={t("username")} /><input value={pubg} onChange={e => setPubg(e.target.value.replace(/\D/g, ""))} placeholder={t("pubgId")} inputMode="numeric" /><button className="px-4 py-2 rounded-md bg-gold text-black font-bold" onClick={() => { save({ username: name, pubg_id: pubg || null }); setEdit(false); }}>{t("save")}</button></div>}</div>
        {msg && <p className="text-sm text-neon mt-2">{msg}</p>}
      </div></div></main>);
}
