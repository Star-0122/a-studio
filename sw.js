const CACHE_NAME = "a-studio-shell-v10";
const OWN_CACHE_PREFIX = "a-studio-";
const APP_SHELL = [
  "./",
  "./index.html",
  "./details.html",
  "./memoru.html",
  "./manifest.json",
  "./maintenance.js",
  "./assets/a-studio-logo.webp",
  "./assets/apple-touch-icon.png"
];

// 百寿のサムネイルはインストール時に保存し、最初からオフラインでも表示できるようにする。
// ほかのサムネイルは表示されたときだけ保存して、キャッシュ容量を抑える。
const THUMBNAILS = [
  "./2025 夏休み サムネ.png",
  "./2026 夏休み サムネ.png",
  "./2026 お正月 サムネ.png",
  "./淡路旅行 サムネ.webp",
  "./じいじばあばの古希お祝い サムネ.webp",
  "./みのるん 卒業お祝い動画 サムネ.png",
  "./祝・百寿 サムネ.png"
];
const OFFLINE_PRIORITY_THUMBNAILS = [
  "./祝・百寿 サムネ.png"
];
const MAX_CACHED_REGULAR_THUMBNAILS = 3;

function isThumbnailRequest(url) {
  return THUMBNAILS.some(path => new URL(path, self.location.href).href === url.href);
}

async function trimThumbnailCache(cache) {
  const priorityUrls = new Set(
    OFFLINE_PRIORITY_THUMBNAILS.map(path => new URL(path, self.location.href).href)
  );
  const thumbnailUrls = new Set(
    THUMBNAILS.map(path => new URL(path, self.location.href).href)
  );
  const regularCachedRequests = (await cache.keys()).filter(request =>
    thumbnailUrls.has(request.url) && !priorityUrls.has(request.url)
  );
  const excess = regularCachedRequests.length - MAX_CACHED_REGULAR_THUMBNAILS;
  if (excess > 0) {
    await Promise.all(
      regularCachedRequests.slice(0, excess).map(request => cache.delete(request))
    );
  }
}

self.addEventListener("install", event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    await cache.addAll(APP_SHELL);
    await Promise.allSettled(
      OFFLINE_PRIORITY_THUMBNAILS.map(path => cache.add(path))
    );
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(
        keys
          .filter(key => key.startsWith(OWN_CACHE_PREFIX) && key !== CACHE_NAME)
          .map(key => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET") return;

  const requestUrl = new URL(request.url);
  if (requestUrl.origin !== self.location.origin) return;

  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);

    if (isThumbnailRequest(requestUrl)) {
      const cached = await cache.match(request);
      if (cached) return cached;

      try {
        const response = await fetch(request);
        if (response && response.ok) {
          await cache.put(request, response.clone());
          await trimThumbnailCache(cache);
        }
        return response;
      } catch (error) {
        return Response.error();
      }
    }

    try {
      const response = await fetch(request);
      if (response && response.ok) {
        await cache.put(request, response.clone());
      }
      return response;
    } catch (error) {
      const cached = await cache.match(request);
      if (cached) return cached;

      if (request.mode === "navigate") {
        const fallback = await cache.match("./index.html");
        if (fallback) return fallback;
      }

      return Response.error();
    }
  })());
});
