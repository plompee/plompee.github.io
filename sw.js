// Lets the installed app open offline. The network always comes first, so a new
// version of the site is never hidden by an old copy.
const CACHE = "dima-v39";
const SHELL = ["/", "/site.css?v=39", "/js/main.js?v=39", "/js/content.js?v=39", "/js/common.js?v=39", "/js/live.js?v=39", "/js/board.js?v=39", "/js/parts.js?v=39", "/js/diagram.js?v=39", "/js/packets.js?v=39", "/js/path.js?v=39", "/js/vendor/three.js?v=39", "/js/windows.js?v=39", "/js/ask.js?v=39", "/js/match.js?v=39", "/js/jack.js?v=39", "/assets/fonts/rubik.woff2", "/assets/fonts/rubik-cyr.woff2", "/assets/fonts/rubik-ext.woff2", "/assets/fonts/jetbrains.woff2", "/assets/fonts/jetbrains-cyr.woff2", "/assets/fonts/jetbrains-ext.woff2", "/Dima_Livak_CV.pdf"];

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
