// Load the application only after the Service Worker takes control, so first-page
// CSS, images, fonts and player assets are intercepted from the initial app request.
const workerReady = window.__BA_STORY_SW_READY__;
if (workerReady && !window.__BA_STORY_DEV_MODE__) {
  const controlled = await workerReady.catch(() => false);
  if (!controlled) console.warn("资源缓存未接管当前页面；请确认站点使用 HTTPS 或 localhost。");
}
if (!window.__BA_STORY_DEV_MODE__) { try { await navigator.storage?.persist?.(); } catch {} }

function requestWorkerMessage(type) {
  return new Promise((resolve, reject) => {
    const controller = navigator.serviceWorker?.controller;
    if (!controller || typeof MessageChannel === "undefined") return reject(new Error("Service Worker 未接管页面"));
    const channel = new MessageChannel();
    const timeout = setTimeout(() => { channel.port1.close(); reject(new Error("缓存查询超时")); }, 20000);
    channel.port1.onmessage = event => { clearTimeout(timeout); channel.port1.close(); resolve(event.data); };
    controller.postMessage({ type }, [channel.port2]);
  });
}

// Expose a small diagnostic API in DevTools for verifying persistent cache activity.
window.__BA_STORY_CACHE__ = {
  stats: () => requestWorkerMessage("BA_STORY_CACHE_STATS"),
  clear: () => requestWorkerMessage("BA_STORY_CACHE_CLEAR"),
};

await import("./lobby/main.jsx");
