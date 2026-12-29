// Lets the installed app open offline. The network always comes first, so a new
// version of the site is never hidden by an old copy.
const CACHE = "dima-v28";
const SHELL = ["/", "/site.css?v=28", "/js/main.js?v=28", "/js/content.js?v=28", "/js/common.js?v=28", "/js/live.js?v=28", "/js/board.js?v=28", "/js/vendor/three.js?v=28", "/js/windows.js?v=28", "/js/ask.js?v=28", "/js/match.js?v=28", "/js/jack.js?v=28", "/assets/fonts/rubik.woff2", "/assets/fonts/rubik-cyr.woff2", "/assets/fonts/rubik-ext.woff2", "/assets/fonts/jetbrains.woff2", "/assets/fonts/jetbrains-cyr.woff2", "/assets/fonts/jetbrains-ext.woff2", "/Dima_Livak_CV.pdf"];

self.addEventListener("install", (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting())));
self.addEventListener("activate", (e) => e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k.startsWith("dima-") && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin || e.request.headers.has("range") || url.pathname.endsWith(".mp4")) return;
  e.respondWith((async () => {
    try {
      const res = await fetch(e.request);
      if (res.ok && res.status === 200) { const copy = res.clone(); e.waitUntil(caches.open(CACHE).then((c) => c.put(e.request, copy))); }
      return res;
    } catch (err) {
      const hit = await caches.match(e.request) || (e.request.mode === "navigate" && url.pathname === "/" && await caches.match("/"));
      if (hit) return hit;
      throw err;
    }
  })());
});
