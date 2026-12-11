import { getModContentType, normalizeModName, normalizeModPath, type ParsedModArchive } from "./parser";

export type ModArchiveSource = ParsedModArchive;
export type ModArchiveProvider = () => readonly ModArchiveSource[];
export type ModResourceResolver = (url: string) => Blob | null;

type Restore = () => void;
let resourceLoadingInstalled = false;

function getPathCandidates(url: string): string[] {
  let parsed: URL;
  try { parsed = new URL(url, typeof location !== "undefined" ? location.href : "https://localhost/"); }
  catch { return []; }
  let decodedPath = parsed.pathname;
  try { decodedPath = decodeURIComponent(parsed.pathname); } catch {}
  const normalized = normalizeModPath(decodedPath);
  const marker = "ba-all-data/";
  const markerIndex = normalized.indexOf(marker);
  const afterMarker = markerIndex >= 0 ? normalized.slice(markerIndex + marker.length) : normalized;
  const withoutData = afterMarker.toLowerCase().startsWith("data/") ? afterMarker.slice(5) : afterMarker;
  return [...new Set([normalized, afterMarker, withoutData].filter(Boolean))];
}

/** 创建只读资源查询器；Mod 数组顺序即覆盖优先级，数组后面的 Mod 优先。 */
export function createModResourceResolver(getArchives: ModArchiveProvider): ModResourceResolver {
  return (url: string): Blob | null => {
    const exactIndex = new Map<string, Blob>();
    const basenameIndex = new Map<string, Blob>();
    for (const archive of getArchives()) {
      const files = new Map(archive.files.map(file => [normalizeModPath(file.path), file]));
      for (const mapping of archive.mappings) {
        const file = files.get(normalizeModPath(mapping.sourcePath));
        if (!file) continue;
        if (mapping.match === "basename") basenameIndex.set(normalizeModName(mapping.targetPath), file.blob);
        else exactIndex.set(normalizeModPath(mapping.targetPath), file.blob);
      }
    }
    const candidates = getPathCandidates(url);
    for (const candidate of candidates) {
      const found = exactIndex.get(candidate);
      if (found) return found;
    }
    const basename = normalizeModName(candidates[0] || url);
    return basenameIndex.get(basename) || null;
  };
}

/**
 * 安装 fetch/Image/XHR/CSS 的资源重定向。当前项目没有调用此函数，故默认不会加载任何 Mod。
 * 后续接入加载流程时，显式调用并在页面卸载或重置时执行返回的 restore 函数。
 */
export function installModResourceLoading(getArchives: ModArchiveProvider): Restore {
  if (typeof window === "undefined") throw new Error("Mod 资源加载只能在浏览器环境中安装。");
  if (resourceLoadingInstalled) throw new Error("Mod 资源加载拦截器已经安装，不能重复安装。");
  resourceLoadingInstalled = true;
  const resolve = createModResourceResolver(getArchives);
  const restores: Restore[] = [];
  const blobUrls = new WeakMap<Blob, string>();
  const allocatedUrls = new Set<string>();
  let disposed = false;
  const toObjectUrl = (blob: Blob): string => {
    let url = blobUrls.get(blob);
    if (!url) { url = URL.createObjectURL(blob); blobUrls.set(blob, url); allocatedUrls.add(url); }
    return url;
  };
  const withLocalUrl = (url: string): string => {
    const blob = resolve(url);
    return blob ? toObjectUrl(blob) : url;
  };

  const installSrc = (prototype: any): void => {
    const descriptor = Object.getOwnPropertyDescriptor(prototype, "src");
    if (!descriptor?.set || !descriptor.get || descriptor.configurable === false) return;
    Object.defineProperty(prototype, "src", { configurable: true, enumerable: descriptor.enumerable, get: descriptor.get, set(this: unknown, value: string) { descriptor.set!.call(this, typeof value === "string" ? withLocalUrl(value) : value); } });
    restores.push(() => Object.defineProperty(prototype, "src", descriptor));
  };
  if (typeof HTMLImageElement !== "undefined") installSrc(HTMLImageElement.prototype);
  if (typeof HTMLMediaElement !== "undefined") installSrc(HTMLMediaElement.prototype);
  if (typeof HTMLSourceElement !== "undefined") installSrc(HTMLSourceElement.prototype);

  if (typeof HTMLVideoElement !== "undefined") {
    const prototype = HTMLVideoElement.prototype;
    const descriptor = Object.getOwnPropertyDescriptor(prototype, "poster");
    if (descriptor?.set && descriptor.get && descriptor.configurable !== false) {
      Object.defineProperty(prototype, "poster", { configurable: true, enumerable: descriptor.enumerable, get: descriptor.get, set(this: HTMLVideoElement, value: string) { descriptor.set!.call(this, typeof value === "string" ? withLocalUrl(value) : value); } });
      restores.push(() => Object.defineProperty(prototype, "poster", descriptor));
    }
  }

  if (typeof Element !== "undefined") {
    const prototype = Element.prototype;
    const nativeSetAttribute = prototype.setAttribute;
    prototype.setAttribute = function(name: string, value: string): void {
      const attribute = String(name).toLowerCase();
      const isImageSource = attribute === "src" && ((typeof HTMLImageElement !== "undefined" && this instanceof HTMLImageElement) || (typeof HTMLMediaElement !== "undefined" && this instanceof HTMLMediaElement) || (typeof HTMLSourceElement !== "undefined" && this instanceof HTMLSourceElement));
      const isVideoPoster = attribute === "poster" && typeof HTMLVideoElement !== "undefined" && this instanceof HTMLVideoElement;
      return nativeSetAttribute.call(this, name, (isImageSource || isVideoPoster) ? withLocalUrl(value) : value);
    };
    restores.push(() => { prototype.setAttribute = nativeSetAttribute; });
  }

  if (typeof CSSStyleDeclaration !== "undefined") {
    const prototype = CSSStyleDeclaration.prototype;
    const nativeSetProperty = prototype.setProperty;
    prototype.setProperty = function(property: string, value: string | null, priority?: string): void {
      const nextValue = value == null ? value : value.replace(/url\(\s*(?:(['"])(.*?)\1|([^)]*?))\s*\)/gi, (match, _quote: string | undefined, quoted: string | undefined, unquoted: string | undefined) => {
        const source = String(quoted ?? unquoted ?? "").trim();
        return source ? `url("${withLocalUrl(source)}")` : match;
      });
      return nativeSetProperty.call(this, property, nextValue, priority);
    };
    restores.push(() => { prototype.setProperty = nativeSetProperty; });
    for (const property of Object.getOwnPropertyNames(prototype)) {
      if (!/(background|image|mask|cursor|content|shapeoutside)/i.test(property)) continue;
      const descriptor = Object.getOwnPropertyDescriptor(prototype, property);
      if (!descriptor?.set || !descriptor.get || descriptor.configurable === false) continue;
      Object.defineProperty(prototype, property, { configurable: true, enumerable: descriptor.enumerable, get: descriptor.get, set(this: CSSStyleDeclaration, value: string) { descriptor.set!.call(this, value.replace(/url\(\s*(?:(['"])(.*?)\1|([^)]*?))\s*\)/gi, (match, _quote: string | undefined, quoted: string | undefined, unquoted: string | undefined) => { const source = String(quoted ?? unquoted ?? "").trim(); return source ? `url("${withLocalUrl(source)}")` : match; })); } });
      restores.push(() => Object.defineProperty(prototype, property, descriptor));
    }
  }

  if (typeof XMLHttpRequest !== "undefined") {
    const prototype = XMLHttpRequest.prototype;
    const nativeOpen = prototype.open;
    prototype.open = function(this: XMLHttpRequest, method: string, url: string | URL, async: boolean = true, username?: string | null, password?: string | null): void {
      const nextUrl = String(method).toUpperCase() === "GET" && async !== false ? withLocalUrl(String(url)) : url;
      return nativeOpen.call(this, method, nextUrl, async, username ?? null, password ?? null);
    } as typeof XMLHttpRequest.prototype.open;
    restores.push(() => { prototype.open = nativeOpen; });
  }

  const nativeFetch = window.fetch.bind(window);
  const modFetch = (async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
    const request = input instanceof Request ? input : undefined;
    const method = String(init?.method || request?.method || "GET").toUpperCase();
    if (method === "GET") {
      const url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
      const blob = resolve(url);
      if (blob) {
        let fallbackType = "application/octet-stream";
        try { fallbackType = getModContentType(new URL(url, location.href).pathname); } catch {}
        return new Response(blob, { status: 200, headers: { "Content-Type": blob.type || fallbackType, "Cache-Control": "no-store", "X-BA-Mod-Resource": "1" } });
      }
    }
    return nativeFetch(input, init);
  }) as typeof fetch;
  window.fetch = modFetch;
  restores.push(() => { if (window.fetch === modFetch) window.fetch = nativeFetch; });

  const beforeUnload = () => { for (const url of allocatedUrls) URL.revokeObjectURL(url); allocatedUrls.clear(); };
  window.addEventListener("beforeunload", beforeUnload, { once: true });
  restores.push(() => window.removeEventListener("beforeunload", beforeUnload));

  return () => {
    if (disposed) return;
    disposed = true;
    for (const restore of restores.reverse()) { try { restore(); } catch (error) { console.warn("恢复 Mod 资源加载钩子失败：", error); } }
    for (const url of allocatedUrls) URL.revokeObjectURL(url);
    allocatedUrls.clear();
    resourceLoadingInstalled = false;
  };
}
