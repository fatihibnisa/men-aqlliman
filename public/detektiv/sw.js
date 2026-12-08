// IZ — rasmlarni telefonda saqlab qo'yadi: ikkinchi ochilishda darhol chiqadi.
// Faqat img/ papkasi keshlanadi; o'yin kodi har doim tarmoqdan yangilanadi.
const C = "iz-img-v1";
self.addEventListener("install", (e) => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith("iz-img-") && k !== C).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin || !/\/img\/[^/]+\.(webp|jpg|png)$/.test(u.pathname)) return;
  e.respondWith(caches.open(C).then(async (c) => {
    const hit = await c.match(e.request);
    if (hit) return hit;
    const r = await fetch(e.request);
    if (r.ok) c.put(e.request, r.clone());
    return r;
  }));
});
