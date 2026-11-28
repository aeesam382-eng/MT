"use client";
import { useEffect, useRef } from "react";
// VIP-only animated background: gold particles, light waves, mouse parallax. Static when the device asks for reduced motion.
export default function GoldBackground() {
  const ref = useRef();
  useEffect(() => {
    const c = ref.current, x = c.getContext("2d"), reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w, h, raf, mx = 0, my = 0, t = 0, ps = [];
    const size = () => { w = c.width = innerWidth; h = c.height = innerHeight; ps = Array.from({ length: Math.min(90, Math.floor(w * h / 18000)) }, () => ({ x: Math.random() * w, y: Math.random() * h, r: Math.random() * 2 + .5, v: Math.random() * .4 + .1, d: Math.random() + .3 })); };
    const move = e => { mx = e.clientX / w - .5; my = e.clientY / h - .5; };
    const draw = () => {
      x.clearRect(0, 0, w, h);
      for (let i = 0; i < 3; i++) { x.beginPath(); for (let q = 0; q <= w; q += 12) { const y = h * (.35 + i * .2) + Math.sin(q / 140 + t * (.6 + i * .2) + i) * 28 + my * 20 * (i + 1); q ? x.lineTo(q, y) : x.moveTo(q, y); } x.strokeStyle = `rgba(232,185,35,${.1 - i * .025})`; x.lineWidth = 2; x.stroke(); }
      x.shadowColor = "#e8b923"; x.shadowBlur = 8;
      ps.forEach(p => { p.y -= p.v; if (p.y < -5) { p.y = h + 5; p.x = Math.random() * w; } x.beginPath(); x.arc(p.x + mx * 40 * p.d, p.y + my * 40 * p.d, p.r, 0, 7); x.fillStyle = `rgba(255,214,90,${.25 + p.d * .3})`; x.fill(); });
      x.shadowBlur = 0; t += .016; if (!reduce) raf = requestAnimationFrame(draw);
    };
    const vis = () => { cancelAnimationFrame(raf); if (!document.hidden && !reduce) raf = requestAnimationFrame(draw); };
    size(); draw(); addEventListener("resize", size); addEventListener("pointermove", move); document.addEventListener("visibilitychange", vis);
    return () => { cancelAnimationFrame(raf); removeEventListener("resize", size); removeEventListener("pointermove", move); document.removeEventListener("visibilitychange", vis); };
  }, []);
  return <canvas ref={ref} aria-hidden className="fixed inset-0 -z-10 pointer-events-none" style={{ background: "radial-gradient(80% 60% at 50% 0,#2a1d00,#07070b 70%)" }} />;
}
