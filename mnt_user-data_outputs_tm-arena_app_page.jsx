"use client";
import Link from "next/link";
import { useT } from "@/lib/i18n";
import InstallButton from "@/components/InstallButton";
import Logo from "@/components/Logo";
import { StoreButtons } from "@/components/Footer";
export default function Home() {
  const { t } = useT();
  return (<main>
    <section className="text-center px-6 pt-16 pb-14 max-w-3xl mx-auto">
      <div className="flex justify-center"><Logo size={120} text={false} /></div>
      <h1 className="font-display text-4xl md:text-6xl font-black mt-4 bg-gradient-to-b from-gold2 to-gold bg-clip-text text-transparent">{t("heroTitle")}</h1>
      <p className="text-gold2 mt-3 tracking-wide">{t("slogan")}</p>
      <p className="text-white/70 mt-4">{t("heroText")}</p>
      <div className="flex justify-center gap-3 mt-7">
        <Link href="/register" className="px-6 py-3 rounded-md border border-neon text-neon font-bold shadow-[0_0_18px_#00f0ff55]">{t("join")}</Link>
        <Link href="/vip" className="px-6 py-3 rounded-md bg-gradient-to-b from-gold2 to-gold text-black font-bold shadow-[0_0_18px_#e8b92399]">{t("vip")}</Link>
      </div>
      <div className="mt-4 flex justify-center"><InstallButton big /></div>
    </section>
    <section className="grid md:grid-cols-2 gap-5 max-w-5xl mx-auto px-6">
      <div className="rounded-xl p-6 bg-[#13203a] border border-[#2a3b5e]"><h2 className="text-xl font-bold mb-2">{t("free")}</h2><p className="text-white/70">{t("freeText")}</p></div>
      <div className="rounded-xl p-6 bg-black border border-gold shadow-[0_0_28px_#e8b92344]"><h2 className="text-xl font-bold text-gold mb-2 font-display">{t("vipT")}</h2><p className="text-gold2/80">{t("vipText")}</p></div>
    </section>
    <section className="max-w-5xl mx-auto px-6 mt-14 text-center"><p className="mb-4 font-semibold">{t("app")}</p><div className="flex justify-center"><StoreButtons /></div></section>
  </main>);
}
