export default function Avatar({ url, size = 96, vip }) {
  const inner = url ? <img src={url} alt="" className="w-full h-full object-cover" /> : <div className="w-full h-full grid place-items-center text-gold text-3xl">♛</div>;
  return vip
    ? <div className="vip-ring" style={{ width: size, height: size }}><div className="w-full h-full overflow-hidden bg-panel">{inner}</div></div>
    : <div className="rounded-full overflow-hidden bg-panel border-4 border-ink" style={{ width: size, height: size }}>{inner}</div>;
}
