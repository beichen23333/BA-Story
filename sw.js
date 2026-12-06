/* Blue Archive Story resource cache service worker. */
const CACHE_VERSION = "ba-story-cache-v6";
const ASSET_CACHE = `${CACHE_VERSION}-assets`;
const SHELL_CACHE = `${CACHE_VERSION}-shell`;
const MAX_ASSET_ENTRIES = 1600;
const APP_SCOPE_URL = new URL(self.registration.scope);
const INDEX_URL = new URL("index.html", APP_SCOPE_URL).href;

self.addEventListener("install", event => {
  event.waitUntil((async () => {
    try {
      const cache = await caches.open(SHELL_CACHE);
      const response = await fetch(INDEX_URL, { cache: "reload" });
      if (response.ok) await cache.put(INDEX_URL, response);
    } catch {}
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter(name => name.startsWith("ba-story-cache-") && !name.startsWith(CACHE_VERSION)).map(name => caches.delete(name)));
    await self.clients.claim();
  })());
});

function shouldCacheRequest(request, url) {
  if (request.method !== "GET" || request.headers.has("range")) return false;
  const path = url.pathname.toLowerCase();
  if (/\.(mp4|m3u8|mpd)$/i.test(path)) return false;
  if (url.hostname === "res.bluearchive.help" && path.startsWith("/image/ba-all-data/")) return true;
  if (url.hostname === "webcnstatic.yostar.net" && path.includes("/assets/")) return true;
  if (url.origin === self.location.origin) {
    if (request.mode === "navigate") return false;
    return /\.(avif|bmp|css|gif|ico|jpe?g|js|json|mjs|otf|png|svg|ttf|wasm|webp|woff2?)$/i.test(path);
  }
  return ["image", "font", "audio"].includes(request.destination);
}

async function trimAssetCache(cache) {
  const keys = await cache.keys();
  const overflow = keys.length - MAX_ASSET_ENTRIES;
  if (overflow > 0) await Promise.all(keys.slice(0, overflow).map(request => cache.delete(request)));
}

function getStableCacheKey(request) {
  const url = new URL(request.url);
  // Excel endpoints append an hourly timestamp only to bypass HTTP caches; don't let it create a new stored copy every hour.
  if (url.hostname === "res.bluearchive.help" && url.pathname.startsWith("/image/ba-all-data/data/")) url.searchParams.delete("t");
  return new Request(url.href, { method: request.method, headers: request.headers, mode: request.mode, credentials: request.credentials, redirect: request.redirect });
}

function respondWithCachedAsset(event, request) {
  let releaseBackgroundTask;
  const backgroundTask = new Promise(resolve => { releaseBackgroundTask = resolve; });
  event.waitUntil(backgroundTask);
  event.respondWith((async () => {
    try {
      const cache = await caches.open(ASSET_CACHE);
      const cacheKey = getStableCacheKey(request);
      const cached = await cache.match(cacheKey);
      if (cached) {
        releaseBackgroundTask(cache.delete(cacheKey).then(() => cache.put(cacheKey, cached.clone())).then(() => trimAssetCache(cache)).catch(() => {}));
        return cached;
      }
      const response = await fetch(request);
      if (response.ok || response.type === "opaque") {
        releaseBackgroundTask(cache.put(cacheKey, response.clone()).then(() => trimAssetCache(cache)).catch(() => {}));
      } else {
        releaseBackgroundTask(Promise.resolve());
      }
      return response;
    } catch (error) {
      releaseBackgroundTask(Promise.resolve());
      throw error;
    }
  })());
}

self.addEventListener("fetch", event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== "GET") return;
  if (request.mode === "navigate" && url.origin === self.location.origin) {
    event.respondWith((async () => {
      try {
        const response = await fetch(request);
        if (response.ok) {
          const cache = await caches.open(SHELL_CACHE);
          await cache.put(INDEX_URL, response.clone()).catch(() => {});
        }
        return response;
      } catch {
        const cache = await caches.open(SHELL_CACHE);
        return await cache.match(INDEX_URL) || Response.error();
      }
    })());
    return;
  }
  if (!shouldCacheRequest(request, url)) return;
  respondWithCachedAsset(event, request);
});
