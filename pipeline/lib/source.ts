import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync, existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { decodeHTML } from "entities";

export interface Page {
  url: string;
  final_url: string;
  title: string;
  text: string;
}

const CACHE_DIR = join(dirname(fileURLToPath(import.meta.url)), "..", ".cache");
const USER_AGENT = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36";

const INLINE_TAGS = "a|abbr|b|bdi|bdo|cite|code|data|dfn|em|font|i|kbd|mark|q|s|samp|small|span|strong|sub|sup|time|u|var|wbr";

export function htmlToText(html: string): { title: string; text: string } {
  const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const title = titleMatch ? decodeHTML(titleMatch[1]).replace(/\s+/g, " ").trim() : "";
  const body = html
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/<head[\s\S]*?<\/head>/i, " ")
    .replace(/<(script|style|noscript|svg|template)\b[\s\S]*?<\/\1>/gi, " ")
    .replace(new RegExp(`</?(?:${INLINE_TAGS})\\b[^>]*>`, "gi"), "")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<[^>]+>/g, "\n");
  const text = decodeHTML(body)
    .replace(/ /g, " ")
    .split("\n")
    .map((line) => line.replace(/[ \t\r\f\v]+/g, " ").trim())
    .filter(Boolean)
    .join("\n");
  return { title, text };
}

function pdfToText(bytes: Buffer): { title: string; text: string } {
  const dir = mkdtempSync(join(tmpdir(), "tapped-pdf-"));
  try {
    const file = join(dir, "doc.pdf");
    writeFileSync(file, bytes);
    const text = execFileSync("pdftotext", ["-enc", "UTF-8", file, "-"], { maxBuffer: 64 << 20 }).toString("utf8");
    const info = execFileSync("pdfinfo", [file]).toString("utf8");
    const title = info.match(/^Title:\s*(.*)$/m)?.[1]?.trim() ?? "";
    return { title, text: text.replace(/\f/g, "\n").replace(/[ \t]+\n/g, "\n") };
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

export async function fetchPage(url: string, { fresh = false } = {}): Promise<Page> {
  const key = createHash("sha256").update(url).digest("hex").slice(0, 16);
  const cached = join(CACHE_DIR, `${key}.json`);
  if (!fresh && existsSync(cached)) return JSON.parse(readFileSync(cached, "utf8"));

  const res = await fetch(url, { headers: { "user-agent": USER_AGENT }, redirect: "follow", signal: AbortSignal.timeout(30_000) });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  const bytes = Buffer.from(await res.arrayBuffer());
  const isPdf = (res.headers.get("content-type") ?? "").includes("pdf") || bytes.subarray(0, 5).toString() === "%PDF-";
  const { title, text } = isPdf ? pdfToText(bytes) : htmlToText(bytes.toString("utf8"));
  const page: Page = { url, final_url: res.url, title, text };

  mkdirSync(CACHE_DIR, { recursive: true });
  writeFileSync(cached, JSON.stringify(page));
  return page;
}

export function normalizeForMatch(s: string): string {
  return decodeHTML(s)
    .normalize("NFKC")
    .replace(/[­​-‍⁠﻿]/g, "")
    .replace(/\s+/g, "");
}

export function pageContains(page: Page, quote: string): boolean {
  return normalizeForMatch(page.text).includes(normalizeForMatch(quote));
}
