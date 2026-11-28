const V = "tm-arena-v4", PRE = ["/", "/offline", "/terms", "/dashboard", "/profile", "/chat", "/tasks", "/redeem", "/tournaments", "/vip", "/icons/icon-192.png"];
self.addEventListener("install", e => e.waitUntil(caches.open(V).then(c => Promise.all(PRE.map(u => c.add(u).catch(() => {})))).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== V).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== "GET" || u.origin !== location.origin || u.pathname.startsWith("/api/") || u.pathname.startsWith("/manager")) return; // live data (Supabase) is never cached
  const keep = res => { if (res.ok) { const c = res.clone(); caches.open(V).then(x => x.put(r, c)); } return res; };
  if (r.mode === "navigate") return e.respondWith(fetch(r).then(keep).catch(() => caches.match(r).then(m => m || caches.match("/offline"))));
  e.respondWith(caches.match(r).then(m => m || fetch(r).then(keep)));
});
