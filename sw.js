/* Persistent cache-first resource worker for Blue Archive Story. */
const CACHE_VERSION = "ba-story-cache-v9";
const RESOURCE_CACHE = `${CACHE_VERSION}-resources`;
const SHELL_CACHE = `${CACHE_VERSION}-shell`;
const MAX_RESOURCE_ENTRIES = 8000;
const MAX_SHELL_ENTRIES = 30;
const APP_SCOPE_URL = new URL(self.registration.scope);
const INDEX_URL = new URL("index.html", APP_SCOPE_URL).href;
const inflightRequests = new Map();
const failedUntil = new Map();
const FAILURE_COOLDOWN_MS = 30000;
const lastUsedAt = new Map();

self.addEventListener("install", event => {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter(name => name.startsWith("ba-story-cache-") && !name.startsWith(CACHE_VERSION)).map(name => caches.delete(name)));
    await self.clients.claim();
  })());
});

function stableCacheKey(request) {
  const url = new URL(request.url);
  url.hash = "";
  url.searchParams.delete("__ba_retry");
  // The source app adds an hourly timestamp to Excel URLs; it is not a content version.
  if (url.hostname === "res.bluearchive.help" && url.pathname.startsWith("/image/ba-all-data/data/")) url.searchParams.delete("t");
  return new Request(url.href, { method: "GET" });
}

function isCacheableRequest(request, url) {
  if (request.method !== "GET" || request.headers.has("range") || request.headers.has("authorization")) return false;
  const path = url.pathname.toLowerCase();
  if (/\.(mp4|m3u8|mpd|webm)$/i.test(path)) return false;
  if (url.hostname === "res.bluearchive.help" && path.startsWith("/image/ba-all-data/")) return true;
  if (url.hostname === "webcnstatic.yostar.net" && path.includes("/assets/")) return true;
  if (url.origin === self.location.origin) {
    if (request.mode === "navigate") return false;
    return /\.(avif|atlas|bmp|css|gif|ico|jpe?g|js|jsx|json|mjs|otf|png|skel|svg|ttf|ts|tsx|wasm|webp|woff2?)$/i.test(path);
  }
  return ["image", "font", "audio", "script", "style"].includes(request.destination);
}

async function trimCache(cache, maxEntries) {
  const keys = await cache.keys();
  const overflow = keys.length - maxEntries;
  if (overflow <= 0) return;
  const ordered = keys.map((request, index) => ({ request, index, used: lastUsedAt.get(request.url) || 0 }));
  ordered.sort((a, b) => a.used - b.used || a.index - b.index);
  await Promise.all(ordered.slice(0, overflow).map(({ request }) => cache.delete(request)));
}

async function putResource(cache, key, response) {
  // Public static assets and story data are intentionally cached even if the origin omits cache headers.
  if (!(response.ok || response.type === "opaque") || response.status === 206 || response.type === "error") return;
  try {
    await cache.put(key, response.clone());
  } catch (error) {
    // On quota pressure, evict older entries and make one bounded retry.
    await trimCache(cache, Math.floor(MAX_RESOURCE_ENTRIES * 0.8)).catch(() => {});
    try { await cache.put(key, response.clone()); } catch (retryError) { console.warn("资源缓存写入失败：", key.url, retryError || error); }
  }
  lastUsedAt.set(key.url, Date.now());
  await trimCache(cache, MAX_RESOURCE_ENTRIES).catch(() => {});
}

async function cacheFirstResource(request) {
  const cache = await caches.open(RESOURCE_CACHE);
  const key = stableCacheKey(request);
  let cached = await cache.match(key);
  if (cached) {
    const failureExpiry = Number(cached.headers.get("X-BA-Cache-Failed-Until") || 0);
    if (!failureExpiry || failureExpiry > Date.now()) {
      lastUsedAt.set(key.url, Date.now());
      return cached;
    }
    await cache.delete(key).catch(() => {});
    cached = undefined;
  }
  const cooldownUntil = failedUntil.get(key.url) || 0;
  if (cooldownUntil > Date.now()) return new Response("资源请求冷却中，请稍后重试。", { status: 503, headers: { "Content-Type": "text/plain; charset=utf-8", "X-BA-Resource-Cooldown": "1" } });
  if (cooldownUntil) failedUntil.delete(key.url);

  // Deduplicate simultaneous misses from different components/tabs controlled by this worker.
  let pending = inflightRequests.get(key.url);
  if (!pending) {
    pending = (async () => {
      try {
        const response = await fetch(request);
        if (response.ok || response.type === "opaque") {
          failedUntil.delete(key.url);
          await putResource(cache, key, response);
        } else {
          const expires = Date.now() + FAILURE_COOLDOWN_MS;
          failedUntil.set(key.url, expires);
          await cache.put(key, new Response("资源暂时不可用，请稍后重试。", { status: 503, headers: { "Content-Type": "text/plain; charset=utf-8", "X-BA-Cache-Failed-Until": String(expires) } })).catch(() => {});
        }
        return response;
      } catch (error) {
        const expires = Date.now() + FAILURE_COOLDOWN_MS;
        failedUntil.set(key.url, expires);
        await cache.put(key, new Response("资源暂时不可用，请稍后重试。", { status: 503, headers: { "Content-Type": "text/plain; charset=utf-8", "X-BA-Cache-Failed-Until": String(expires) } })).catch(() => {});
        return new Response("资源暂时不可用，请稍后重试。", { status: 503, headers: { "Content-Type": "text/plain; charset=utf-8", "X-BA-Cache-Failed-Until": String(expires) } });
      }
    })();
    inflightRequests.set(key.url, pending);
  }
  try {
    const response = await pending;
    return response.clone();
  } catch (error) {
    // A stale copy, when present, is preferable to another request against an unstable origin.
    const stale = await cache.match(key);
    if (stale) return stale;
    throw error;
  } finally {
    if (inflightRequests.get(key.url) === pending) inflightRequests.delete(key.url);
  }
}

async function cacheFirstNavigation(request) {
  const cache = await caches.open(SHELL_CACHE);
  const key = new Request(request.url, { method: "GET" });
  const cached = await cache.match(key);
  if (cached) return cached;
  try {
    const response = await fetch(request);
    if (response.ok) {
      await cache.put(key, response.clone()).catch(() => {});
      await trimCache(cache, MAX_SHELL_ENTRIES).catch(() => {});
    }
    return response;
  } catch (error) {
    const fallback = await cache.match(new Request(INDEX_URL, { method: "GET" }));
    if (fallback) return fallback;
    throw error;
  }
}

self.addEventListener("message", event => {
  if (event.data?.type === "BA_STORY_CACHE_STATS" && event.ports?.[0]) {
    event.waitUntil((async () => {
      const cache = await caches.open(RESOURCE_CACHE);
      const keys = await cache.keys();
      let failureCooldowns = 0;
      for (const key of keys) {
        const response = await cache.match(key);
        if (Number(response?.headers.get("X-BA-Cache-Failed-Until") || 0) > Date.now()) failureCooldowns++;
      }
      event.ports[0].postMessage({ version: CACHE_VERSION, resourceEntries: keys.length, failureCooldowns });
    })());
  }
  if (event.data?.type === "BA_STORY_CACHE_CLEAR") {
    event.waitUntil((async () => {
      await caches.delete(RESOURCE_CACHE);
      event.ports?.[0]?.postMessage({ cleared: true });
    })());
  }
});

self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  // 显式重试绕过负缓存与失败冷却直连源站；成功结果写回不带重试参数的标准缓存键。
  if (url.searchParams.has("__ba_retry")) {
    if (!isCacheableRequest(request, url)) return;
    event.respondWith((async () => {
      const response = await fetch(request, { cache: "no-store" });
      if (response.ok || response.type === "opaque") {
        try { const cache = await caches.open(RESOURCE_CACHE); await putResource(cache, stableCacheKey(request), response); }
        catch (error) { console.warn("重试成功但缓存写入失败：", request.url, error); }
      }
      return response;
    })());
    return;
  }
  if (request.mode === "navigate" && url.origin === self.location.origin) {
    event.respondWith(cacheFirstNavigation(request));
    return;
  }
  if (!isCacheableRequest(request, url)) return;
  event.respondWith(cacheFirstResource(request));
});
