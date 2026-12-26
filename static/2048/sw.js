// 修改图标或清单后，把版本号 +1
const CACHE = "notion2048-v3";
const CORE = ["./", "./manifest.webmanifest", "./icon-192.png", "./icon-512.png",
  "./icon-maskable-512.png", "./apple-touch-icon.png", "./favicon.ico"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(CORE.map((u) => new Request(u, { cache: "reload" })))).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      // 只清理本游戏的旧缓存，不动博客的其他缓存
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith("notion2048-") && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.registration.navigationPreload?.enable())
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== location.origin) return;

  const save = (key, res) => {
    if (res.ok && !res.redirected) {
      const copy = res.clone();
      e.waitUntil(caches.open(CACHE).then((c) => c.put(key, copy)));
    }
    return res;
  };

  // 页面：网络优先（配合 navigation preload），离线时用缓存
  if (req.mode === "navigate") {
    e.respondWith((async () => {
      try {
        return save("./", (await e.preloadResponse) || (await fetch(req)));
      } catch {
        return (await caches.match("./", { cacheName: CACHE })) || Response.error();
      }
    })());
    return;
  }

  // 字体与图标：stale-while-revalidate，先给缓存、后台更新
  const hit = caches.match(req, { cacheName: CACHE });
  const fresh = fetch(req).then((res) => save(req, res));
  e.waitUntil(fresh.catch(() => {}));
  e.respondWith(hit.then((h) => h || fresh));
});
