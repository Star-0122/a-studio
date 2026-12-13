const CACHE_NAME = "a-studio-shell-v4";
const OWN_CACHE_PREFIX = "a-studio-";
const APP_SHELL = [
  "./",
  "./index.html",
  "./details.html",
  "./manifest.json",
  "./maintenance.js",
  "./assets/a-studio-logo.webp",
  "./assets/apple-touch-icon.png"
];

const THUMBNAILS = [
  "./2025 夏休み サムネ.png",
  "./2026 夏休み サムネ.png",
  "./2026 お正月 サムネ.png",
  "./淡路旅行 サムネ.webp",
  "./じいじばあばの古希お祝い サムネ.webp",
  "./みのるん 卒業お祝い動画 サムネ.png",
  "./祝・百寿 サムネ.png"
];

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(async cache => {
        await cache.addAll(APP_SHELL);
        await Promise.allSettled(THUMBNAILS.map(url => cache.add(url)));
      })
      .then(() => self.skipWaiting())
  );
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
    try {
      const response = await fetch(request);
      if (response && response.ok) {
        const cache = await caches.open(CACHE_NAME);
        await cache.put(request, response.clone());
      }
      return response;
    } catch (error) {
      const cached = await caches.match(request);
      if (cached) return cached;

      if (request.mode === "navigate") {
        const fallback = await caches.match("./index.html");
        if (fallback) return fallback;
      }

      return Response.error();
    }
  })());
});
