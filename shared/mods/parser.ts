export type ModType = "character" | "memory-lobby" | "resource-pack" | "ui" | "audio" | "background" | "other";
export type ModTarget = { type: string; id?: string; name?: string; path: string };
export type ModMappingDefinition = { source: string; target: string; match?: "path" | "basename" };
export type ModManifest = { format: "ba-mod"; formatVersion: 1; id: string; name: string; version: string; type: ModType; author?: string; description?: string; targets?: ModTarget[]; mappings?: ModMappingDefinition[] };
export type ModFile = { path: string; blob: Blob; size: number };
export type ModResourceMapping = { sourcePath: string; targetPath: string; match: "path" | "basename" };
export type ParsedModArchive = { sourceName: string; manifest: ModManifest | null; files: ModFile[]; mappings: ModResourceMapping[] };

const MAX_ARCHIVE_FILES = 2000;
const MAX_SINGLE_FILE_SIZE = 128 * 1024 * 1024;
const MAX_TOTAL_FILE_SIZE = 512 * 1024 * 1024;
const MOD_TYPES: ModType[] = ["character", "memory-lobby", "resource-pack", "ui", "audio", "background", "other"];

export function normalizeModPath(value: string): string {
  return String(value || "").replace(/\\/g, "/").replace(/^\/+/, "").split("/").filter(part => part && part !== "." && part !== "..").join("/").toLowerCase();
}

export function normalizeModName(value: string): string {
  return String(value || "").split(/[\\/]/).pop()?.toLowerCase() || "";
}

export function getModContentType(path: string): string {
  const ext = path.split(".").pop()?.toLowerCase();
  return ({ png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg", webp: "image/webp", gif: "image/gif", avif: "image/avif", atlas: "text/plain; charset=utf-8", json: "application/json", skel: "application/octet-stream", mp3: "audio/mpeg", ogg: "audio/ogg", wav: "audio/wav", m4a: "audio/mp4", mp4: "video/mp4", webm: "video/webm", ttf: "font/ttf", otf: "font/otf", woff: "font/woff", woff2: "font/woff2", xml: "application/xml", txt: "text/plain; charset=utf-8" } as Record<string, string>)[ext || ""] || "application/octet-stream";
}

function safeRelativePath(value: unknown, label: string): string {
  const raw = String(value || "").replace(/\\/g, "/").trim();
  if (!raw || raw.startsWith("/") || /^[a-z][a-z0-9+.-]*:/i.test(raw) || raw.split("/").some(part => part === "..")) throw new Error(`${label} 必须是 ZIP 根目录下的相对路径，且不能包含 ..。`);
  return raw.replace(/^\.\//, "").replace(/\/+/g, "/");
}

function targetPathFromValue(value: unknown): string {
  let raw = String(value || "").trim();
  if (!raw) throw new Error("Mod 映射 target 不能为空。");
  if (/^[a-z][a-z0-9+.-]*:\/\//i.test(raw)) raw = new URL(raw).pathname;
  raw = raw.replace(/\\/g, "/").replace(/^\/+/, "");
  try { raw = decodeURIComponent(raw); } catch {}
  if (raw.split("/").some(part => part === "..")) throw new Error("Mod 映射 target 不能包含 ..。");
  const marker = "ba-all-data/";
  const markerIndex = raw.toLowerCase().indexOf(marker);
  if (markerIndex >= 0) raw = raw.slice(markerIndex + marker.length);
  if (raw.toLowerCase().startsWith("data/")) raw = raw.slice(5);
  return raw;
}

async function inflateRaw(data: Uint8Array): Promise<Uint8Array> {
  if (typeof DecompressionStream === "undefined") throw new Error("当前浏览器不支持 ZIP 解压，请使用新版 Chrome、Edge 或 Firefox。");
  const stream = new Blob([data]).stream().pipeThrough(new DecompressionStream("deflate-raw" as CompressionFormat));
  return new Uint8Array(await new Response(stream).arrayBuffer());
}

async function readZip(file: Blob): Promise<ModFile[]> {
  const bytes = new Uint8Array(await file.arrayBuffer());
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let endOffset = -1;
  for (let offset = bytes.length - 22, min = Math.max(0, bytes.length - 65557); offset >= min; offset--) {
    if (view.getUint32(offset, true) === 0x06054b50) { endOffset = offset; break; }
  }
  if (endOffset < 0) throw new Error("不是有效的 ZIP 文件：找不到中央目录。");
  const count = view.getUint16(endOffset + 10, true);
  let cursor = view.getUint32(endOffset + 16, true);
  if (count > MAX_ARCHIVE_FILES) throw new Error(`ZIP 文件数量超过限制（${MAX_ARCHIVE_FILES}）。`);
  const decoder = new TextDecoder("utf-8");
  const files: ModFile[] = [];
  let totalSize = 0;
  for (let index = 0; index < count; index++) {
    if (cursor + 46 > bytes.length || view.getUint32(cursor, true) !== 0x02014b50) throw new Error("ZIP 中央目录格式损坏。");
    const flags = view.getUint16(cursor + 8, true);
    const method = view.getUint16(cursor + 10, true);
    const compressedSize = view.getUint32(cursor + 20, true);
    const uncompressedSize = view.getUint32(cursor + 24, true);
    const nameLength = view.getUint16(cursor + 28, true);
    const extraLength = view.getUint16(cursor + 30, true);
    const commentLength = view.getUint16(cursor + 32, true);
    const localOffset = view.getUint32(cursor + 42, true);
    const rawName = decoder.decode(bytes.subarray(cursor + 46, cursor + 46 + nameLength));
    cursor += 46 + nameLength + extraLength + commentLength;
    const path = rawName.replace(/\\/g, "/");
    if (!path || path.endsWith("/") || path.startsWith("/") || path.split("/").some(part => part === "..") || (flags & 1)) continue;
    if (uncompressedSize > MAX_SINGLE_FILE_SIZE) throw new Error(`文件 ${path} 超过单文件大小限制。`);
    if (localOffset + 30 > bytes.length || view.getUint32(localOffset, true) !== 0x04034b50) throw new Error(`ZIP 文件头损坏：${path}`);
    const localNameLength = view.getUint16(localOffset + 26, true);
    const localExtraLength = view.getUint16(localOffset + 28, true);
    const dataStart = localOffset + 30 + localNameLength + localExtraLength;
    const compressed = bytes.subarray(dataStart, dataStart + compressedSize);
    if (dataStart + compressedSize > bytes.length) throw new Error(`ZIP 文件内容不完整：${path}`);
    let content: Uint8Array;
    if (method === 0) content = compressed.slice();
    else if (method === 8) content = await inflateRaw(compressed);
    else throw new Error(`ZIP 使用了不支持的压缩方式（${method}）：${path}`);
    if (content.byteLength !== uncompressedSize) throw new Error(`ZIP 解压大小不匹配：${path}`);
    totalSize += content.byteLength;
    if (totalSize > MAX_TOTAL_FILE_SIZE) throw new Error("ZIP 解压后的总资源大小超过 512 MB 限制。");
    files.push({ path, blob: new Blob([content], { type: getModContentType(path) }), size: content.byteLength });
  }
  if (!files.length) throw new Error("ZIP 中没有可用的资源文件。");
  return files;
}

function validateManifest(input: unknown, files: ModFile[]): { manifest: ModManifest; resourceFiles: ModFile[]; mappings: ModResourceMapping[] } {
  if (!input || typeof input !== "object") throw new Error("mod.json 必须是 JSON 对象。");
  const raw = input as Record<string, any>;
  if (raw.format !== "ba-mod" || raw.formatVersion !== 1) throw new Error("不支持的 Mod 清单格式：需要 format=ba-mod 且 formatVersion=1。");
  const id = String(raw.id || "").trim();
  const name = String(raw.name || "").trim();
  const version = String(raw.version || "").trim();
  if (!/^[a-z0-9][a-z0-9._-]{1,63}$/i.test(id)) throw new Error("mod.json 的 id 必须为 2-64 位字母、数字、点、下划线或连字符。");
  if (!name || name.length > 100) throw new Error("mod.json 的 name 不能为空且不能超过 100 个字符。");
  if (!version || version.length > 40) throw new Error("mod.json 的 version 不能为空且不能超过 40 个字符。");
  if (!MOD_TYPES.includes(raw.type)) throw new Error(`mod.json 的 type 无效，可选值：${MOD_TYPES.join("、")}。`);
  const targets: ModTarget[] = Array.isArray(raw.targets) ? raw.targets.map((target: any, index: number) => {
    if (!target || typeof target !== "object" || !String(target.type || "").trim()) throw new Error(`mod.json targets[${index}].type 不能为空。`);
    return { type: String(target.type).trim(), id: target.id == null ? undefined : String(target.id), name: target.name == null ? undefined : String(target.name), path: targetPathFromValue(target.path) };
  }) : [];
  const manifest: ModManifest = { format: "ba-mod", formatVersion: 1, id, name, version, type: raw.type, author: raw.author == null ? undefined : String(raw.author), description: raw.description == null ? undefined : String(raw.description), targets };
  const manifestFile = files.find(file => ["mod.json", "manifest.json"].includes(normalizeModPath(file.path)) && !file.path.includes("/"));
  if (!manifestFile) throw new Error("内部错误：未找到 mod.json / manifest.json。");
  const resourceFiles = files.filter(file => file !== manifestFile);
  const fileMap = new Map(resourceFiles.map(file => [normalizeModPath(file.path), file]));
  const mappings: ModResourceMapping[] = [];
  if (raw.mappings !== undefined && !Array.isArray(raw.mappings)) throw new Error("mod.json 的 mappings 必须是数组。");
  for (const [index, item] of (raw.mappings || []).entries()) {
    if (!item || typeof item !== "object") throw new Error(`mod.json mappings[${index}] 格式错误。`);
    const sourcePath = safeRelativePath(item.source, `mappings[${index}].source`);
    const targetPath = targetPathFromValue(item.target);
    if (item.match !== undefined && !["path", "basename"].includes(item.match)) throw new Error(`mod.json mappings[${index}].match 只能是 path 或 basename。`);
    const match = item.match === "basename" ? "basename" : "path";
    const sourcePrefix = sourcePath.replace(/\/+$/, "");
    const sourceKey = normalizeModPath(sourcePrefix);
    const sourceFile = fileMap.get(sourceKey);
    const directoryFiles = sourceFile ? [] : resourceFiles.filter(file => normalizeModPath(file.path).startsWith(`${sourceKey}/`));
    const entries = sourceFile ? [{ file: sourceFile, target: targetPath }] : directoryFiles.map(file => {
      const relative = file.path.split("/").slice(sourcePrefix.split("/").length).join("/");
      return { file, target: `${targetPath.replace(/\/+$/, "")}/${relative}` };
    });
    if (!entries.length) throw new Error(`mod.json 映射源文件或目录不存在：${sourcePath}`);
    for (const entry of entries) {
      const normalizedTarget = normalizeModPath(entry.target);
      if (targets.length && !targets.some(target => { const scope = normalizeModPath(target.path); return normalizedTarget === scope || normalizedTarget.startsWith(`${scope}/`); })) throw new Error(`映射目标 ${entry.target} 不属于任何 targets[].path，请补充作用范围或修正 target。`);
      mappings.push({ sourcePath: entry.file.path, targetPath: entry.target, match: sourceFile ? match : "path" });
    }
  }
  for (const file of resourceFiles) if (!mappings.some(mapping => normalizeModPath(mapping.sourcePath) === normalizeModPath(file.path))) {
    const targetPath = file.path;
    const normalizedTarget = normalizeModPath(targetPath);
    if (targets.length && !targets.some(target => { const scope = normalizeModPath(target.path); return normalizedTarget === scope || normalizedTarget.startsWith(`${scope}/`); })) throw new Error(`未映射文件 ${file.path} 也不在任何 targets[].path 下；请为该文件添加 mappings 项或补充作用范围。`);
    mappings.push({ sourcePath: file.path, targetPath, match: "path" });
  }
  manifest.mappings = mappings.map(mapping => ({ source: mapping.sourcePath, target: mapping.targetPath, match: mapping.match }));
  return { manifest, resourceFiles, mappings };
}

/** 解压 ZIP 并解析 mod.json；本函数只解析，不保存、不启用，也不触发资源覆盖。 */
export async function parseModArchive(file: Blob & { name?: string }): Promise<ParsedModArchive> {
  if (!(file instanceof Blob)) throw new TypeError("parseModArchive 需要 Blob 或 File。 ");
  const allFiles = await readZip(file);
  const manifestFile = allFiles.find(item => ["mod.json", "manifest.json"].includes(normalizeModPath(item.path)) && !item.path.includes("/"));
  const sourceName = file.name || "local-mod.zip";
  if (!manifestFile) {
    return { sourceName, manifest: null, files: allFiles, mappings: allFiles.map(item => ({ sourcePath: item.path, targetPath: item.path, match: "basename" })) };
  }
  let rawManifest: unknown;
  try { rawManifest = JSON.parse(await manifestFile.blob.text()); }
  catch (error) { throw new Error(`Mod 清单 JSON 解析失败：${error instanceof Error ? error.message : String(error)}`); }
  const parsed = validateManifest(rawManifest, allFiles);
  return { sourceName, manifest: parsed.manifest, files: parsed.resourceFiles, mappings: parsed.mappings };
}
