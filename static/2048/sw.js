// 修改图标或清单后，把版本号 +1
const CACHE = "notion2048-v2";
const CORE = ["./", "./manifest.webmanifest", "./icon-192.png", "./icon-512.png",
  "./icon-maskable-512.png", "./apple-touch-icon.png", "./favicon.ico"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(CORE)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      // 只清理本游戏的旧缓存，不动博客的其他缓存
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith("notion2048-") && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== location.origin) return;

  const save = (key, res) => {
    if (res.ok) {
      const copy = res.clone();
      e.waitUntil(caches.open(CACHE).then((c) => c.put(key, copy)));
    }
    return res;
  };

  // 页面：网络优先（博客更新即时生效），离线时用缓存
  if (req.mode === "navigate") {
    e.respondWith(
      fetch(req).then((res) => save("./", res)).catch(() => caches.match("./", { cacheName: CACHE }))
    );
    return;
  }

  // 字体与图标：缓存优先
  e.respondWith(
    caches.match(req, { cacheName: CACHE }).then((hit) => hit || fetch(req).then((res) => save(req, res)))
  );
});
