const CORE_CACHE = "nbu-3d-campus-core-dc06360d";
const RUNTIME_CACHE = "nbu-3d-campus-rt-dc06360d";
const MAX_RUNTIME_ENTRIES = 45;
const MAX_CACHE_BYTES = 3145728;
const CORE_URLS = [
  "./", "./index.html", "./gta6.html", "./cinema.html", "./naifrog.html", "./nbu_gta6_showcase.html",
  "./nbu_hud_theme.css", "./manifest.webmanifest", "./assets/share_cover.jpg",
  "./nbu_vendor.3e7de379.bundle.js", "./nbu_app_gta6.80a2f6d9.bundle.js", "./nbu_app_naifrog.97cdb03d.bundle.js", "./nbu_app_showcase.eb403691.bundle.js"
];
const matchOwn = (r) => caches.open(CORE_CACHE).then((c) => c.match(r)).then((h) => h || caches.open(RUNTIME_CACHE).then((c) => c.match(r)));

async function trimRuntimeCache(cache) {
  const keys = await cache.keys();
  if (keys.length > MAX_RUNTIME_ENTRIES) {
    await Promise.all(keys.slice(0, keys.length - MAX_RUNTIME_ENTRIES).map((k) => cache.delete(k)));
  }
}

self.addEventListener("install", (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CORE_CACHE).then((cache) =>
      Promise.allSettled(CORE_URLS.map((u) => cache.add(u))).then((res) => {
        const failed = res.map((r, i) => (r.status === "rejected" ? CORE_URLS[i] : null)).filter(Boolean);
        if (failed.length) console.warn("[SW] Core cache misses:", failed);
      })
    )
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => (k.startsWith("nbu-3d-campus-") || k.startsWith("nbu-3d-core-") || k.startsWith("nbu-3d-rt-")) && k !== CORE_CACHE && k !== RUNTIME_CACHE).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin || url.pathname.startsWith("/__save_")) return;
  if (url.pathname.endsWith(".glb") || url.pathname.includes("/assets/buildings_hd/") || url.pathname.includes("/assets/nai_turnarounds/")) return;
  if (req.headers.has("range")) { event.respondWith(fetch(req).catch(() => matchOwn(req.url))); return; }

  const isNav = req.mode === "navigate" || url.pathname.endsWith(".html") || url.pathname === "/";
  const isData = url.pathname.includes("/data/") && url.pathname.endsWith(".json");
  if (isNav || isData || url.pathname.endsWith(".webmanifest")) {
    event.respondWith(
      fetch(req).then((res) => {
        if (res && res.status === 200 && res.type === "basic") {
          const copy = res.clone(), tgt = isData ? RUNTIME_CACHE : CORE_CACHE;
          caches.open(tgt).then((c) => c.put(req, copy).then(() => (isData ? trimRuntimeCache(c) : null))).catch(() => {});
        }
        return res;
      }).catch(() => matchOwn(req).then((r) => r || (isNav ? (matchOwn("./index.html").then((h) => h || matchOwn("./nbu_gta6_showcase.html"))) : undefined)))
    );
    return;
  }

  event.respondWith(
    matchOwn(req).then((cached) => {
      if (cached) return cached;
      return fetch(req).then((res) => {
        const cl = Number(res.headers.get("content-length") || 0);
        const skipPath = url.pathname.includes("/assets/buildings_hd/") || url.pathname.includes("/assets/nai_turnarounds/") || url.pathname.includes("nbu_campus_web");
        const skipSize = cl > MAX_CACHE_BYTES || (cl === 0 && url.pathname.endsWith(".glb"));
        if (res && res.status === 200 && res.type === "basic" && !skipPath && !skipSize) {
          const copy = res.clone();
          caches.open(RUNTIME_CACHE).then((c) => c.put(req, copy).then(() => trimRuntimeCache(c))).catch(() => {});
        }
        return res;
      });
    })
  );
});
