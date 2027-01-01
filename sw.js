/* global __FILES__, __PAGES__ */
// Offline cache for the standalone Útikész app. The build fills in the
// version and the file list (see offlineServiceWorker in vite.config.ts).
const CACHE = "utikesz-c0d982c38cf2";
const FILES = ["./","apple-touch-icon-utikesz.png","assets/SourceSerif4-Regular-IpLKW43r.ttf","assets/brand--zZS0W4X.css","assets/brand-DGOZ8DQm.js","assets/brand-logo-FUcf9O6A.png","assets/cover-picker-CQTqnM-C.js","assets/cover-picker-DZiJwzU-.css","assets/figtree-latin-ext-wght-normal-DCwSJGxG.woff2","assets/figtree-latin-wght-normal-D_ZTVpCC.woff2","assets/guide-cards-DkgdYDPt.js","assets/index-CuXM2-4p.js","assets/index-pVr8jCdS.css","assets/jsx-runtime-CB2SzCab.js","assets/leaflet-src-BkZtBaGN.js","assets/pdf-cyMBzbjB.js","assets/pdf.worker.min-BQ4fozmn.js","assets/pdf.worker.min-rsCePomN.mjs","brand-logo.png","icon-192.png","icon-512.png","icon.svg","index.html","manifest.webmanifest"];
// The other pages (offer studio, website, workshop) and their files. They
// are not downloaded with the phone app, only once someone opens them.
const PAGES = {"szervezo.html":["apple-touch-icon-szervezo.png","assets/Figtree-Bold-CnuFHRRE.ttf","assets/Figtree-Regular-VtLqxhSM.ttf","assets/Figtree-SemiBold-B0xMtDcJ.ttf","assets/brand-Bzz4veXy.png","assets/ikon-food-Cw6PW8cB.png","assets/ikon-programs-Iw_iPw-a.png","assets/ikon-sights-BcmFnMsl.png","assets/ikon-stay-MvYIbSFG.png","assets/ikon-tips-BKwgdagB.png","assets/ikon-transport-CX2uoOlP.png","assets/studio-BFtGsFhW.js","assets/studio-CfoBoXSG.css","assets/szervezo-3E8JJkxZ.js","icon-szervezo-192.png","icon-szervezo-512.png","icon-szervezo.svg","manifest-szervezo.webmanifest"],"honlap.html":["assets/honlap-BbYsLA1C.css","assets/honlap-CEOppoX9.js","assets/site-model-DwhlEXb8.js","assets/site-store-DtwyOELi.js","site-Figtree-Regular.ttf","site-Figtree-SemiBold.ttf","site-SourceSerif4-Regular.ttf","site-app-demo-2-poster.jpg","site-app-demo-3-poster.jpg","site-app-packing.jpg","site-app-places.jpg","site-athen-betekinto-01.webp","site-athen-betekinto-02.webp","site-athen-cover.webp","site-hero-athens.webp","site-hero-cafe.webp","site-krakko-betekinto-01.webp","site-krakko-betekinto-02.webp","site-krakko-cover.webp","site-krakko-egy-nap-borito.webp","site-krakko-hirdetes-1080x1350.jpg","site-krakko-preview-programs.webp","site-krakko-preview-sights.webp","site-malta-betekinto-01.webp","site-malta-betekinto-02.webp","site-malta-cover.webp","site-nizza-betekinto-01.webp","site-nizza-betekinto-02.webp","site-nizza-cover.webp","site-rolam-mdina.jpg","site-roma-betekinto-01.webp","site-roma-betekinto-02.webp","site-roma-cover.webp","site-utikesz-logo.png","site.css","sitemap.xml"],"muhely.html":["assets/Figtree-Bold-CnuFHRRE.ttf","assets/Figtree-Regular-VtLqxhSM.ttf","assets/Figtree-SemiBold-B0xMtDcJ.ttf","assets/brand-Bzz4veXy.png","assets/brand-logo-muhely-C_QWlDyt.png","assets/ikon-food-Cw6PW8cB.png","assets/ikon-programs-Iw_iPw-a.png","assets/ikon-sights-BcmFnMsl.png","assets/ikon-stay-MvYIbSFG.png","assets/ikon-tips-BKwgdagB.png","assets/ikon-transport-CX2uoOlP.png","assets/muhely-Cc6_uvr8.js","assets/muhely-HgtGUzZY.css","assets/site-model-DwhlEXb8.js","assets/site-store-DtwyOELi.js","assets/studio-BFtGsFhW.js","assets/studio-CfoBoXSG.css"]};

// Saves a page and its files for offline use; a failed file is skipped.
async function keepPage(name) {
  const files = PAGES[name];
  if (!files) return;
  const cache = await caches.open(CACHE);
  for (const file of [name, ...files]) {
    const url = new URL(file, self.registration.scope).href;
    try {
      if (await cache.match(url)) continue;
      const response = await fetch(new Request(url, { cache: "reload" }));
      if (response.ok) await cache.put(url, response);
    } catch {}
  }
}
// Pages this phone already kept in an older version stay available.
async function keptPages() {
  const names = [];
  for (const key of await caches.keys()) {
    if (!key.startsWith("utikesz-") || key === CACHE || key === TILES || key === MOTIFS) continue;
    const old = await caches.open(key);
    for (const name of Object.keys(PAGES))
      if (
        !names.includes(name) &&
        (await old.match(new URL(name, self.registration.scope).href))
      )
        names.push(name);
  }
  return names;
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      // Fresh copies only: a page the browser cached a few minutes ago
      // could point to files of an older version.
      .then((cache) =>
        cache.addAll(FILES.map((file) => new Request(file, { cache: "reload" }))),
      )
      .then(async () => {
        try {
          for (const name of await keptPages()) await keepPage(name);
        } catch {}
      })
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter(
              (key) =>
                key.startsWith("utikesz-") &&
                key !== CACHE &&
                key !== TILES &&
                key !== MOTIFS,
            )
            .map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

// Map tiles seen once stay for offline use (at most this many).
const TILES = "utikesz-tiles";
const MAX_TILES = 1500;
async function tile(request) {
  const cache = await caches.open(TILES);
  const hit = await cache.match(request);
  if (hit) return hit;
  const response = await fetch(request);
  if (response.ok) {
    await cache.put(request, response.clone());
    const keys = await cache.keys();
    for (const old of keys.slice(0, Math.max(0, keys.length - MAX_TILES)))
      await cache.delete(old);
  }
  return response;
}

// Line drawings (motivumok/…) seen once stay across app updates, so a
// trip's drawings show offline even after a new version replaced CACHE.
// The cached copy answers at once; a fresh one is fetched in the background.
const MOTIFS = "utikesz-motivumok";
async function motif(event) {
  const cache = await caches.open(MOTIFS);
  const hit = await cache.match(event.request, { ignoreVary: true });
  const fresh = fetch(event.request)
    .then(async (response) => {
      if (response.status === 200)
        await cache.put(event.request, response.clone()).catch(() => {});
      return response;
    })
    .catch(() => null);
  if (hit) {
    event.waitUntil(fresh);
    return hit;
  }
  return (await fresh) || Response.error();
}

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (
    request.method === "GET" &&
    new URL(request.url).hostname === "tile.openstreetmap.org"
  ) {
    event.respondWith(tile(request));
    return;
  }
  if (
    request.method !== "GET" ||
    new URL(request.url).origin !== location.origin ||
    // Videos are fetched in byte ranges (206), which the cache cannot store;
    // answering them here broke the website's demo video. The network serves them.
    request.headers.has("range") ||
    request.destination === "video" ||
    request.destination === "audio"
  )
    return;
  if (new URL(request.url).pathname.includes("/motivumok/")) {
    event.respondWith(motif(event));
    return;
  }
  event.respondWith(
    (async () => {
      const cache = await caches.open(CACHE);
      // Opening the app: the newest page when the network answers quickly,
      // else the cached one, so it starts without internet too.
      if (request.mode === "navigate") {
        // Each entry point needs its own offline page. Drop tracking/query
        // parameters, and resolve the scope root to the client entry point.
        const pageUrl = new URL(request.url);
        pageUrl.search = "";
        pageUrl.hash = "";
        if (pageUrl.pathname === new URL(self.registration.scope).pathname)
          pageUrl.pathname += "index.html";
        const cached = await cache.match(pageUrl.href, { ignoreVary: true });
        try {
          const fresh = await Promise.race([
            fetch(request, { cache: "no-cache" }),
            new Promise((_, reject) => setTimeout(reject, cached ? 3000 : 15000)),
          ]);
          if (fresh.ok) {
            const name = pageUrl.pathname.split("/").pop();
            if (PAGES[name] && event.waitUntil) event.waitUntil(keepPage(name));
            return fresh;
          }
        } catch {}
        return cached || fetch(request);
      }
      // ignoreVary: files are cached without an Origin header, but module
      // scripts ask with one; a server sending "Vary: Origin" would make
      // every script miss the cache and the app fail to start offline.
      const cached = await cache.match(request, { ignoreVary: true });
      if (cached) return cached;
      const response = await fetch(request);
      if (response.status === 200) await cache.put(request, response.clone()).catch(() => {});
      return response;
    })(),
  );
});

