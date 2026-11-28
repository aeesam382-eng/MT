import Logo from "./Logo";
export const PRESETS = ["linear-gradient(120deg,#0b1020,#1c3a7a)", "linear-gradient(120deg,#12001f,#ff2bd6 140%)", "linear-gradient(120deg,#001a1f,#00f0ff 150%)", "linear-gradient(120deg,#1a1200,#e8b923 150%)", "linear-gradient(120deg,#07070b,#3a3a4a)"];
export default function Banner({ value, vip, className = "h-36 md:h-52" }) {
  const preset = value?.startsWith("preset:") ? PRESETS[+value.slice(7)] : null;
  const style = preset ? { background: preset } : value ? { backgroundImage: `url(${value})`, backgroundSize: "cover", backgroundPosition: "center" } : null;
  return (<div className={`relative w-full overflow-hidden rounded-t-xl ${className}`} style={style || { background: "radial-gradient(70% 120% at 50% 0,#e8b92333,#07070b 70%)" }}>
    {vip && <div className="vip-sheen absolute inset-0" />}
    {!value && <div className="absolute inset-0 grid place-items-center opacity-70"><Logo size={56} /></div>}
  </div>);
}
