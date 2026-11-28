"use client";
import { useEffect, useState } from "react";
import { useT } from "@/lib/i18n";
import Logo from "@/components/Logo";
const L = {
en: { vip: "VIP", plansT: "Plans & prices", price: "Price (€)", daysF: "Days", activeF: "Active", firstT: "first-time offer", ordersT: "Pending VIP requests", confirm: "Confirm payment", rejectV: "Reject", activeVip: "Active VIP members", cancelV: "Cancel VIP", grantT: "Grant VIP to a member", tmId: "TM ARENA ID", revenue: "VIP revenue (confirmed orders)", thisMonth: "this month", sellerHint: "Seller contact (WhatsApp number with country code, or an https link) is set in Settings.", pendV: "Pending VIP", priceNote: "New prices apply to new requests only.", title: "Manager Panel", loginT: "Manager Login", setupT: "Create Your Manager Password", hint: "You create this password yourself. It is stored only as a secure hash — nobody, including Claude, can read it.", pwd: "Password", pwd2: "Repeat password", code: "Setup code (from your server settings)", enter: "Enter", create: "Create password", mismatch: "Passwords do not match.", locked: "Login is locked. Try again in", left: "tries left", out: "Log out",
 claude: "Claude AI Manager", recharge: "Batch Recharge", videos: "Videos", tournaments: "Tournaments", settings: "Settings", password: "Password",
 members: "Members", pendT: "Pending tasks", pendU: "Pending UC", alerts: "Unread alerts", apiOk: "Claude API key: configured ✔", apiNo: "Claude API key: missing — set ANTHROPIC_API_KEY on the server",
 ask: "Ask Claude", askPh: "Ask about members, tasks, UC, security…", send: "Ask", daily: "Daily Report", gen: "Generate report", skills: "Skills ON/OFF", skillsHint: "Claude only sees the data of skills that are ON. Claude can never act — you click every button.", secAlerts: "Security Alerts", markRead: "Mark all read", none: "Nothing here.",
 prepare: "Prepare batch", approveAll: "Approve All", reject: "Reject batch", paid: "Mark as sent", csv: "Export list", nothing: "Nothing to prepare right now.", total: "Total",
 addV: "Add draft video", vt: "Title", vu: "Video link (https://…)", pubAll: "Publish All", drafts: "drafts",
 newT: "Create tournament", prize: "Prize", max: "Max players", vip: "VIP only", award: "Award", place: "Place", pts: "Points", finish: "Finish", desc: "Description",
 cur: "Current password", nw: "New password", change: "Change password", changed: "Password changed. Other sessions were signed out.", save: "Save", saved: "Saved" },
ar: { vip: "VIP", plansT: "الباقات والأسعار", price: "السعر (€)", daysF: "الأيام", activeF: "فعّالة", firstT: "عرض أول مرة", ordersT: "طلبات VIP المعلّقة", confirm: "تأكيد الدفع", rejectV: "رفض", activeVip: "أعضاء VIP الفعّالون", cancelV: "إلغاء VIP", grantT: "منح VIP لعضو", tmId: "معرّف TM ARENA", revenue: "إيرادات VIP (الطلبات المؤكدة)", thisMonth: "هذا الشهر", sellerHint: "جهة تواصل البائع (رقم واتساب مع رمز الدولة، أو رابط https) تُضبط في الإعدادات.", pendV: "VIP معلّق", priceNote: "الأسعار الجديدة تسري على الطلبات الجديدة فقط.", title: "لوحة المدير", loginT: "دخول المدير", setupT: "أنشئ كلمة مرور المدير", hint: "أنت من تنشئ كلمة المرور بنفسك. تُحفظ كبصمة مشفّرة فقط — لا أحد، بمن فيهم Claude، يستطيع قراءتها.", pwd: "كلمة المرور", pwd2: "أعد كلمة المرور", code: "رمز الإعداد (من إعدادات الخادم)", enter: "دخول", create: "إنشاء كلمة المرور", mismatch: "كلمتا المرور غير متطابقتين.", locked: "الدخول مقفل. حاول بعد", left: "محاولات متبقية", out: "تسجيل الخروج",
 claude: "مدير Claude الذكي", recharge: "شحن الدفعات", videos: "الفيديوهات", tournaments: "البطولات", settings: "الإعدادات", password: "كلمة المرور",
 members: "الأعضاء", pendT: "مهام معلّقة", pendU: "UC معلّق", alerts: "تنبيهات غير مقروءة", apiOk: "مفتاح Claude: مضبوط ✔", apiNo: "مفتاح Claude غير موجود — اضبط ANTHROPIC_API_KEY على الخادم",
 ask: "اسأل Claude", askPh: "اسأل عن الأعضاء والمهام وUC والأمان…", send: "اسأل", daily: "التقرير اليومي", gen: "أنشئ التقرير", skills: "تشغيل/إيقاف المهارات", skillsHint: "يرى Claude بيانات المهارات المفعّلة فقط. Claude لا ينفّذ شيئاً — أنت تضغط كل زر.", secAlerts: "تنبيهات الأمان", markRead: "تعليم الكل كمقروء", none: "لا شيء هنا.",
 prepare: "جهّز الدفعة", approveAll: "موافقة على الكل", reject: "رفض الدفعة", paid: "تم الإرسال", csv: "تصدير القائمة", nothing: "لا يوجد ما يُجهَّز الآن.", total: "الإجمالي",
 addV: "أضف فيديو (مسودة)", vt: "العنوان", vu: "رابط الفيديو (https://…)", pubAll: "نشر الكل", drafts: "مسودات",
 newT: "إنشاء بطولة", prize: "الجائزة", max: "أقصى عدد لاعبين", vip: "VIP فقط", award: "منح", place: "المركز", pts: "النقاط", finish: "إنهاء", desc: "الوصف",
 cur: "كلمة المرور الحالية", nw: "كلمة المرور الجديدة", change: "تغيير كلمة المرور", changed: "تم تغيير كلمة المرور. أُغلقت الجلسات الأخرى.", save: "حفظ", saved: "تم الحفظ" } };
const post = (url, body) => fetch(url, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
const api = async (action, body = {}) => { const r = await post("/api/manager/data", { action, ...body }), j = await r.json().catch(() => ({})); if (r.status === 401) throw Object.assign(new Error("unauthorized"), { auth: true }); if (!r.ok) throw new Error(j.error || "error"); return j; };
const box = "bg-panel rounded-xl p-4 border border-white/10 space-y-2", btn = "px-4 py-1.5 rounded-md text-sm font-bold", gold = btn + " bg-gold text-black", line = btn + " border border-neon text-neon";

function Login({ T, done }) {
  const [setup, setSetup] = useState(null), [pw, setPw] = useState(""), [pw2, setPw2] = useState(""), [code, setCode] = useState(""), [msg, setMsg] = useState(""), [until, setUntil] = useState(null), [, tick] = useState(0);
  useEffect(() => { fetch("/api/manager/login").then(r => r.json()).then(d => { setSetup(d.setup); if (d.locked_until && new Date(d.locked_until) > new Date()) setUntil(new Date(d.locked_until)); }); const i = setInterval(() => tick(x => x + 1), 1000); return () => clearInterval(i); }, []);
  const secs = until ? Math.max(0, Math.ceil((until - Date.now()) / 1000)) : 0;
  const go = async () => {
    setMsg(""); if (setup && pw !== pw2) return setMsg(T("mismatch"));
    const r = await post("/api/manager/login", { password: pw, setupCode: code }), j = await r.json().catch(() => ({}));
    if (r.ok) return done(); setPw(""); setPw2("");
    if (r.status === 423) { setUntil(new Date(j.until)); return; }
    setMsg(j.error + (j.left != null ? ` (${j.left} ${T("left")})` : ""));
  };
  if (setup === null) return null;
  return (<main className="max-w-sm mx-auto p-6"><div className="text-center mb-4"><Logo size={56} /></div>
    <div className="bg-panel border border-gold/30 rounded-xl p-6 space-y-3"><h1 className="font-display text-gold text-xl">{setup ? T("setupT") : T("loginT")}</h1>
      {setup && <p className="text-xs text-white/60">{T("hint")}</p>}
      {secs > 0 ? <p className="text-pink font-mono">{T("locked")} {String(Math.floor(secs / 60)).padStart(2, "0")}:{String(secs % 60).padStart(2, "0")}</p> : <>
        {setup && <input type="password" autoComplete="off" placeholder={T("code")} value={code} onChange={e => setCode(e.target.value)} />}
        <input type="password" autoComplete={setup ? "new-password" : "current-password"} placeholder={T("pwd")} value={pw} onChange={e => setPw(e.target.value)} onKeyDown={e => !setup && e.key === "Enter" && go()} />
        {setup && <input type="password" autoComplete="new-password" placeholder={T("pwd2")} value={pw2} onChange={e => setPw2(e.target.value)} />}
        <button onClick={go} className={gold + " w-full py-2.5"}>{setup ? T("create") : T("enter")}</button></>}
      {msg && <p className="text-pink text-sm">{msg}</p>}</div></main>);
}

function ClaudeTab({ T, call, refresh }) {
  const [q, setQ] = useState(""), [ans, setAns] = useState(""), [busy, setBusy] = useState(false), [rep, setRep] = useState(null), [skills, setSkills] = useState([]), [alerts, setAlerts] = useState([]);
  const load = async () => { const s = await call("skills"); s && setSkills(s.skills); const a = await call("alerts"); a && setAlerts(a.alerts); const r = await call("report_latest"); r && setRep(r.report); };
  useEffect(() => { load(); }, []);
  const lang = document.documentElement.lang;
  return (<div className="space-y-4">
    <div className={box}><h2 className="font-bold">{T("ask")}</h2><textarea className="h-24" value={q} onChange={e => setQ(e.target.value)} placeholder={T("askPh")} />
      <button disabled={busy || !q.trim()} className={gold + " disabled:opacity-40"} onClick={async () => { setBusy(true); const d = await call("ask", { q }); setAns(d?.text || ""); setBusy(false); }}>{busy ? "…" : T("send")}</button>
      {ans && <div className="bg-ink rounded-md p-3 whitespace-pre-wrap text-sm">{ans}</div>}</div>
    <div className={box}><div className="flex items-center gap-3"><h2 className="font-bold flex-1">{T("daily")}</h2><button className={gold} onClick={async () => { const d = await call("report"); d && setRep(d.report); }}>{T("gen")}</button></div>
      {rep ? <div className="text-sm space-y-2"><p className="text-white/50">{new Date(rep.created_at).toLocaleString()}</p><pre className="bg-ink rounded p-2 overflow-x-auto">{JSON.stringify(rep.stats, null, 1)}</pre>{rep.summary && <p className="whitespace-pre-wrap">{rep.summary}</p>}</div> : <p className="text-white/50 text-sm">{T("none")}</p>}</div>
    <div className={box}><h2 className="font-bold">{T("skills")}</h2><p className="text-xs text-white/60">{T("skillsHint")}</p>
      {skills.map(s => <div key={s.key} className="flex items-center gap-3 text-sm"><div className="flex-1"><b>{lang === "ar" ? s.name_ar : s.name_en}</b><p className="text-white/50 text-xs">{s.description}</p></div>
        <button onClick={async () => { await call("skill_set", { key: s.key, enabled: !s.enabled }); load(); }} className={btn + (s.enabled ? " bg-green-500 text-black" : " border border-white/30")}>{s.enabled ? "ON" : "OFF"}</button></div>)}</div>
    <div className={box}><div className="flex items-center gap-3"><h2 className="font-bold flex-1">{T("secAlerts")}</h2><button className={line} onClick={async () => { await call("alerts_read"); load(); refresh(); }}>{T("markRead")}</button></div>
      {!alerts.length && <p className="text-white/50 text-sm">{T("none")}</p>}
      <div className="max-h-72 overflow-y-auto space-y-1">{alerts.map(a => <p key={a.id} className={`text-sm ${a.read ? "text-white/50" : "text-white"}`}><b className={a.kind === "lockout" ? "text-pink" : "text-gold"}>{a.kind}</b> · {a.detail} <span className="text-white/40">{new Date(a.created_at).toLocaleString()}</span></p>)}</div></div>
  </div>);
}

function Recharge({ T, call, refresh }) {
  const [d, setD] = useState({ batches: [], reqs: [] }), [msg, setMsg] = useState("");
  const load = async () => { const r = await call("uc_list"); r && setD(r); refresh(); };
  useEffect(() => { load(); }, []);
  const rpc = async (fn, args, after) => { const r = await call("rpc", { fn, args }); if (r && after && r.data == null) setMsg(after); else setMsg(""); load(); };
  const csv = b => { const rows = ["tm_id,username,pubg_id,uc", ...d.reqs.filter(r => r.batch_id === b.id).map(r => `${r.member.tm_id},${r.member.username},${r.pubg_id},${r.uc}`)]; const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([rows.join("\n")], { type: "text/csv" })); a.download = `uc-batch-${b.id}.csv`; a.click(); };
  return (<div className={box}><div className="flex items-center gap-3"><h2 className="font-bold flex-1">{T("recharge")}</h2><button className={gold} onClick={() => rpc("prepare_uc_batch", {}, T("nothing"))}>{T("prepare")}</button></div>
    {msg && <p className="text-neon text-sm">{msg}</p>}{!d.batches.length && <p className="text-white/50 text-sm">{T("none")}</p>}
    {d.batches.map(b => <div key={b.id} className="border border-white/10 rounded-lg p-3"><p className="font-semibold">#{b.id} · {b.status} · {T("total")}: {b.total_members} × 10 UC = <span className="text-gold">{b.total_uc} UC</span></p>
      <div className="text-sm text-white/70 max-h-40 overflow-y-auto my-2">{d.reqs.filter(r => r.batch_id === b.id).map(r => <p key={r.id}>{r.member.tm_id} · {r.member.username} · PUBG {r.pubg_id} · {r.uc} UC</p>)}</div>
      <div className="flex gap-2 flex-wrap"><button className={line} onClick={() => csv(b)}>{T("csv")}</button>
        {b.status === "awaiting_approval" && <><button className={gold} onClick={() => rpc("approve_uc_batch", { p_id: b.id })}>{T("approveAll")}</button><button className={btn + " border border-pink text-pink"} onClick={() => rpc("reject_uc_batch", { p_id: b.id })}>{T("reject")}</button></>}
        {b.status === "approved" && <button className={gold} onClick={() => rpc("mark_batch_paid", { p_id: b.id })}>{T("paid")}</button>}</div></div>)}</div>);
}

function Videos({ T, call }) {
  const [v, setV] = useState([]), [t, setT] = useState(""), [u, setU] = useState("");
  const load = async () => { const r = await call("videos"); r && setV(r.videos); }; useEffect(() => { load(); }, []);
  const drafts = v.filter(x => x.status === "draft").length;
  return (<div className={box}><h2 className="font-bold">{T("videos")}</h2>
    <div className="flex gap-2 flex-wrap"><input className="flex-1" placeholder={T("vt")} value={t} onChange={e => setT(e.target.value)} /><input className="flex-1" placeholder={T("vu")} value={u} onChange={e => setU(e.target.value)} /><button className={line} onClick={async () => { if (await call("video_add", { title: t, url: u })) { setT(""); setU(""); load(); } }}>{T("addV")}</button></div>
    <button disabled={!drafts} className={gold + " disabled:opacity-40"} onClick={async () => { await call("videos_publish_all"); load(); }}>{T("pubAll")} ({drafts} {T("drafts")})</button>
    {v.map(x => <p key={x.id} className="text-sm"><span className={x.status === "published" ? "text-green-300" : "text-gold"}>[{x.status}]</span> {x.title} <span className="text-white/40 break-all">{x.url}</span></p>)}</div>);
}

function Tournaments({ T, call }) {
  const [list, setList] = useState([]), [res, setRes] = useState({}), [f, setF] = useState({ title: "", description: "", prize: "", starts: "", max: 100, vip: false }), [msg, setMsg] = useState("");
  const load = async () => { const r = await call("tournaments"); r && setList(r.list); }; useEffect(() => { load(); }, []);
  const rpc = async (fn, args) => { const r = await call("rpc", { fn, args }); setMsg(r ? "" : msg); load(); };
  return (<div className="space-y-4"><div className={box}><h2 className="font-bold">{T("newT")}</h2>
    <input placeholder={T("vt")} value={f.title} onChange={e => setF({ ...f, title: e.target.value })} /><input placeholder={T("desc")} value={f.description} onChange={e => setF({ ...f, description: e.target.value })} />
    <input placeholder={T("prize")} value={f.prize} onChange={e => setF({ ...f, prize: e.target.value })} /><input type="datetime-local" value={f.starts} onChange={e => setF({ ...f, starts: e.target.value })} />
    <input type="number" placeholder={T("max")} value={f.max} onChange={e => setF({ ...f, max: +e.target.value })} />
    <label className="flex items-center gap-2 text-sm"><input type="checkbox" className="!w-4" checked={f.vip} onChange={e => setF({ ...f, vip: e.target.checked })} />{T("vip")}</label>
    <button className={gold} onClick={() => rpc("create_tournament", { p_title: f.title, p_desc: f.description, p_prize: f.prize, p_starts: f.starts ? new Date(f.starts).toISOString() : null, p_max: f.max, p_vip: f.vip })}>{T("newT")}</button></div>
    {list.map(x => <div key={x.id} className={box}><h3 className="font-bold">{x.title}</h3>
      {x.entries.map(e => { const k = `${x.id}:${e.member_id}`, v = res[k] || {}; return <div key={k} className="flex gap-2 items-center text-sm"><span className="flex-1">{e.member.username} ({e.member.tm_id})</span>
        {e.placement ? <span className="text-gold">#{e.placement} +{e.prize_points}</span> : <><input className="!w-20" type="number" placeholder={T("place")} onChange={ev => setRes({ ...res, [k]: { ...v, p: +ev.target.value } })} /><input className="!w-24" type="number" placeholder={T("pts")} onChange={ev => setRes({ ...res, [k]: { ...v, pts: +ev.target.value } })} />
          <button className={gold} onClick={() => rpc("set_result", { p_t: x.id, p_m: e.member_id, p_place: v.p || 0, p_pts: v.pts || 0 })}>{T("award")}</button></>}</div>; })}
      <button className={btn + " border border-white/30"} onClick={async () => { await call("tournament_finish", { id: x.id }); load(); }}>{T("finish")}</button></div>)}</div>);
}

function Settings({ T, call }) {
  const [s, setS] = useState({}), [m, setM] = useState("");
  useEffect(() => { call("settings_get").then(r => r && setS(r.s)); }, []);
  return (<div className={box}><h2 className="font-bold">{T("settings")}</h2>
    {["youtube", "kick", "facebook", "tiktok", "tz", "min_lives", "seller_contact"].map(k => <label key={k} className="block text-sm">{k}<input value={s[k] ?? ""} onChange={e => setS({ ...s, [k]: e.target.value })} /></label>)}
    <button className={gold} onClick={async () => { const { id, ...v } = s; setM((await call("settings_save", { v })) ? T("saved") : ""); }}>{T("save")}</button>{m && <span className="text-neon text-sm ms-2">{m}</span>}</div>);
}

function Password({ T }) {
  const [c, setC] = useState(""), [n, setN] = useState(""), [n2, setN2] = useState(""), [m, setM] = useState("");
  const go = async () => { if (n !== n2) return setM(T("mismatch")); const r = await post("/api/manager/password", { current: c, next: n }), j = await r.json().catch(() => ({})); setC(""); setN(""); setN2(""); setM(r.ok ? T("changed") : r.status === 423 ? T("locked") : j.error); };
  return (<div className={box + " max-w-sm"}><h2 className="font-bold">{T("change")}</h2>
    <input type="password" autoComplete="current-password" placeholder={T("cur")} value={c} onChange={e => setC(e.target.value)} /><input type="password" autoComplete="new-password" placeholder={T("nw")} value={n} onChange={e => setN(e.target.value)} /><input type="password" autoComplete="new-password" placeholder={T("pwd2")} value={n2} onChange={e => setN2(e.target.value)} />
    <button className={gold} onClick={go}>{T("change")}</button>{m && <p className="text-sm text-neon">{m}</p>}</div>);
}

function Vip({ T, call, refresh }) {
  const [d, setD] = useState(null), [g, setG] = useState({ tm: "", plan: "" });
  const load = async () => { const r = await call("vip_overview"); r && setD(r); refresh(); }; useEffect(() => { load(); }, []);
  if (!d) return null;
  const upd = (id, k, v) => setD({ ...d, plans: d.plans.map(p => p.id === id ? { ...p, [k]: v } : p) });
  const rpc = async (fn, args) => { await call("rpc", { fn, args }); load(); }, date = x => new Date(x).toLocaleDateString();
  return (<div className="space-y-4">
    <div className={box}><h2 className="font-bold">{T("plansT")}</h2><p className="text-xs text-white/60">{T("sellerHint")} {T("priceNote")}</p>
      {d.plans.map(p => <div key={p.id} className="flex flex-wrap items-center gap-2 text-sm"><b className="flex-1 min-w-[8rem]">{p.name_en}{p.intro && <span className="text-gold text-xs"> · {T("firstT")}</span>}</b>
        <label>{T("price")}<input className="!w-24" type="number" step="0.5" value={p.price} onChange={e => upd(p.id, "price", e.target.value)} /></label>
        <label>{T("daysF")}<input className="!w-20" type="number" value={p.days} onChange={e => upd(p.id, "days", e.target.value)} /></label>
        <label className="flex items-center gap-1"><input type="checkbox" className="!w-4" checked={p.active} onChange={e => upd(p.id, "active", e.target.checked)} />{T("activeF")}</label>
        <button className={gold} onClick={async () => { await call("vip_plan_save", p); load(); }}>{T("save")}</button></div>)}
      <p className="text-sm text-neon">{T("revenue")}: €{d.revenue.total} ({d.revenue.count}) · {T("thisMonth")}: €{d.revenue.month}</p></div>
    <div className={box}><h2 className="font-bold">{T("ordersT")}</h2>{!d.orders.length && <p className="text-white/50 text-sm">{T("none")}</p>}
      {d.orders.map(o => <div key={o.id} className="flex flex-wrap items-center gap-2 text-sm border-b border-white/5 pb-2"><span className="flex-1">#{o.id} · {o.member.tm_id} · {o.member.username} · {o.plan?.name_en} · €{o.price} / {o.days}d · {date(o.created_at)}</span>
        <button className={gold} onClick={() => rpc("confirm_vip_order", { p_id: o.id })}>{T("confirm")}</button><button className={btn + " border border-pink text-pink"} onClick={() => rpc("reject_vip_order", { p_id: o.id })}>{T("rejectV")}</button></div>)}</div>
    <div className={box}><h2 className="font-bold">{T("grantT")}</h2><div className="flex gap-2 flex-wrap"><input className="flex-1" placeholder="TM-100001" value={g.tm} onChange={e => setG({ ...g, tm: e.target.value })} />
      <select className="flex-1" value={g.plan} onChange={e => setG({ ...g, plan: e.target.value })}><option value="">—</option>{d.plans.map(p => <option key={p.id} value={p.id}>{p.name_en} (€{p.price}, {p.days}d)</option>)}</select>
      <button className={gold} disabled={!g.tm || !g.plan} onClick={() => rpc("grant_vip", { p_tm_id: g.tm, p_plan: +g.plan })}>{T("grantT")}</button></div></div>
    <div className={box}><h2 className="font-bold">{T("activeVip")} ({d.active.length})</h2>{!d.active.length && <p className="text-white/50 text-sm">{T("none")}</p>}
      {d.active.map(m => <div key={m.id} className="flex items-center gap-2 text-sm"><span className="flex-1">{m.tm_id} · {m.username} · {date(m.vip_until)}</span><button className={btn + " border border-pink text-pink"} onClick={() => rpc("cancel_vip", { p_member: m.id })}>{T("cancelV")}</button></div>)}</div>
  </div>);
}

function Panel({ T, out }) {
  const [tab, setTab] = useState(() => ["claude", "recharge", "vip", "videos", "tournaments", "settings", "password"].includes(location.hash.slice(1)) ? location.hash.slice(1) : "claude"), [ov, setOv] = useState({}), [msg, setMsg] = useState("");
  const call = async (a, b) => { try { setMsg(""); return await api(a, b); } catch (e) { if (e.auth) out(); else setMsg(e.message); return null; } };
  const refresh = async () => { const d = await call("overview"); d && setOv(d); }; useEffect(() => { refresh(); }, []);
  const P = { T, call, refresh };
  const logout = async () => { await post("/api/manager/logout", {}); out(); };
  const chip = (l, v) => <div className="bg-panel rounded-lg p-3 border border-white/10 text-center"><p className="text-xs text-white/60">{l}</p><p className="text-xl font-bold text-gold">{v ?? "–"}</p></div>;
  return (<main className="max-w-4xl mx-auto p-4 space-y-4">
    <div className="flex items-center gap-3"><h1 className="font-display text-gold text-2xl flex-1">{T("title")}</h1><button onClick={logout} className={line}>{T("out")}</button></div>
    <div className="grid grid-cols-2 md:grid-cols-5 gap-2">{chip(T("members"), ov.members)}{chip(T("pendT"), ov.pendingTasks)}{chip(T("pendU"), ov.pendingUc)}{chip(T("alerts"), ov.alerts)}{chip(T("pendV"), ov.pendingVip)}</div>
    <p className={`text-xs ${ov.apiKey ? "text-green-300" : "text-pink"}`}>{ov.apiKey ? T("apiOk") : T("apiNo")}</p>
    <div className="flex gap-2 flex-wrap">{["claude", "recharge", "vip", "videos", "tournaments", "settings", "password"].map(k => <button key={k} onClick={() => setTab(k)} className={btn + (tab === k ? " bg-gold text-black" : " border border-white/20")}>{T(k)}</button>)}</div>
    {msg && <p className="text-pink">{msg}</p>}
    {tab === "claude" && <ClaudeTab {...P} />}{tab === "recharge" && <Recharge {...P} />}{tab === "vip" && <Vip {...P} />}{tab === "videos" && <Videos {...P} />}{tab === "tournaments" && <Tournaments {...P} />}{tab === "settings" && <Settings {...P} />}{tab === "password" && <Password T={T} />}
  </main>);
}

export default function Manager() {
  const { lang } = useT(), T = k => L[lang][k] ?? L.en[k] ?? k, [st, setSt] = useState("loading");
  useEffect(() => { fetch("/api/manager/session").then(r => setSt(r.ok ? "panel" : "login")).catch(() => setSt("login")); }, []);
  if (st === "loading") return null;
  return st === "panel" ? <Panel T={T} out={() => setSt("login")} /> : <Login T={T} done={() => setSt("panel")} />;
}
