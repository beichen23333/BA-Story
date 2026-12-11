#!/usr/bin/env node
import { readdir, readFile, mkdir, writeFile, stat } from "node:fs/promises";
import { resolve, relative, sep } from "node:path";
import { createHash, randomBytes, createCipheriv } from "node:crypto";
import { gzipSync, constants as zlibConstants } from "node:zlib";

const MAGIC = Buffer.from("BASTDB01", "ascii");
const FORMAT = "BA-STORY-DATA-DB";
const FORMAT_VERSION = 1;
const FLAG_GZIP = 1;
const FLAG_AES_GCM = 2;

function usage() {
  console.error("用法：node scripts/build-data-db.mjs <data-source-dir> <output-data-dir> [--no-encryption]");
  console.error("示例：node scripts/build-data-db.mjs ./data ./deploy/data");
  process.exit(1);
}

function normalizeRelativePath(value) {
  return value.split(sep).join("/").replace(/^\/+/, "");
}

function parseKey(value) {
  if (!value) return null;
  let key;
  if (/^[a-f0-9]{64}$/i.test(value)) key = Buffer.from(value, "hex");
  else key = Buffer.from(value.replace(/-/g, "+").replace(/_/g, "/"), "base64");
  if (key.length !== 32) throw new Error("BA_DATA_DB_KEY 必须是 32 字节的 Base64 或 64 位十六进制密钥。");
  return key;
}

async function collectJsonFiles(root, current = root) {
  const entries = await readdir(current, { withFileTypes: true });
  const result = [];
  for (const entry of entries) {
    const absolutePath = resolve(current, entry.name);
    if (entry.isDirectory()) result.push(...await collectJsonFiles(root, absolutePath));
    else if (entry.isFile() && entry.name.toLowerCase().endsWith(".json")) result.push(absolutePath);
  }
  return result;
}

async function main() {
  const [sourceArg, outputArg, ...options] = process.argv.slice(2);
  if (!sourceArg || !outputArg || options.some(option => option !== "--no-encryption")) usage();
  const sourceDir = resolve(sourceArg);
  const outputDir = resolve(outputArg);
  const noEncryption = options.includes("--no-encryption");
  const key = noEncryption ? null : parseKey(process.env.BA_DATA_DB_KEY || "");
  if (!noEncryption && !key) throw new Error("默认要求 AES-256-GCM 加密。请设置 BA_DATA_DB_KEY，或显式传入 --no-encryption。");
  const sourceStat = await stat(sourceDir).catch(() => null);
  if (!sourceStat?.isDirectory()) throw new Error(`数据源目录不存在：${sourceDir}`);

  const jsonFiles = await collectJsonFiles(sourceDir);
  if (!jsonFiles.length) throw new Error(`数据源目录中没有找到 JSON：${sourceDir}`);
  const files = Object.create(null);
  const caseFoldedPaths = new Set();
  let rawBytes = 0;
  for (const absolutePath of jsonFiles.sort()) {
    const path = normalizeRelativePath(relative(sourceDir, absolutePath));
    const normalizedKey = path.toLocaleLowerCase("en-US");
    if (caseFoldedPaths.has(normalizedKey)) throw new Error(`发现大小写冲突的 JSON 路径：${path}`);
    caseFoldedPaths.add(normalizedKey);
    const content = (await readFile(absolutePath, "utf8")).replace(/^\uFEFF/, "");
    try { JSON.parse(content); }
    catch (error) { throw new Error(`JSON 格式错误：${path}\n${error.message}`); }
    files[path] = content;
    rawBytes += Buffer.byteLength(content);
  }

  const dbDocument = {
    format: FORMAT,
    formatVersion: FORMAT_VERSION,
    generatedAt: new Date().toISOString(),
    fileCount: Object.keys(files).length,
    files,
  };
  const jsonBytes = Buffer.from(JSON.stringify(dbDocument), "utf8");
  const compressed = gzipSync(jsonBytes, { level: 9, mtime: 0, strategy: zlibConstants.Z_DEFAULT_STRATEGY });

  let flags = FLAG_GZIP;
  let nonce = Buffer.alloc(0);
  let tag = Buffer.alloc(0);
  let payload = compressed;
  if (key) {
    flags |= FLAG_AES_GCM;
    nonce = randomBytes(12);
    const cipher = createCipheriv("aes-256-gcm", key, nonce);
    payload = Buffer.concat([cipher.update(compressed), cipher.final()]);
    tag = cipher.getAuthTag();
  }
  const header = Buffer.alloc(4);
  header[0] = flags;
  header[1] = nonce.length;
  header[2] = tag.length;
  header[3] = 0;
  const dbBytes = Buffer.concat([MAGIC, header, nonce, tag, payload]);
  const hash = createHash("sha256").update(dbBytes).digest("hex");

  await mkdir(outputDir, { recursive: true });
  await writeFile(resolve(outputDir, "DB"), dbBytes);
  await writeFile(resolve(outputDir, "DB.hash"), `${hash}\n`, "utf8");
  const ratio = rawBytes ? (dbBytes.length / rawBytes * 100).toFixed(2) : "0.00";
  console.log("Data DB 构建完成：");
  console.log(`  JSON 文件数：${Object.keys(files).length}`);
  console.log(`  原始 JSON：${(rawBytes / 1024 / 1024).toFixed(2)} MiB`);
  console.log(`  DB 文件：${(dbBytes.length / 1024 / 1024).toFixed(2)} MiB`);
  console.log(`  压缩后体积：${ratio}%`);
  console.log(`  SHA-256：${hash}`);
  console.log(`  AES-256-GCM：${key ? "已启用" : "未启用（显式选择）"}`);
  console.log(`  输出：${outputDir}${sep}DB 与 DB.hash`);
}

main().catch(error => { console.error(`Data DB 构建失败：${error?.stack || error}`); process.exitCode = 1; });
