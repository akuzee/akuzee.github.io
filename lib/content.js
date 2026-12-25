// Reads the markdown files in src/content and decides which posts are visible.
// This is the only place that decides: a post left out here never reaches any page.
import fs from "node:fs";
import path from "node:path";
import yaml from "js-yaml";
import { DateTime } from "luxon";

export const ZONE = "America/New_York";
const STATUSES = ["draft", "public-draft", "published"];

// "2026-03-01", "2026-03-01 09:00" or "2026-03-01T09:00-05:00".
// Without an offset, the date or time is New York time. Returns null if it can't be read.
export function parseDate(value) {
  const text = String(value ?? "").trim();
  if (!/^\d{4}-\d{2}-\d{2}/.test(text)) return null;
  const date = DateTime.fromISO(text.replace(/\s+/, "T"), { zone: ZONE });
  return date.isValid ? date.toJSDate() : null;
}

// "published" | "public-draft" | "scheduled" | "draft"
export function postState({ status, date }, now) {
  if (status === "public-draft") return "public-draft";
  if (status !== "published" || !date) return "draft";
  return date <= now ? "published" : "scheduled";
}

export function parseFile(text, file) {
  const match = text.match(/^\uFEFF?---[ \t]*\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n([\s\S]*))?$/);
  if (!match) return { body: text }; // no settings, so no status: a draft
  try {
    // CORE_SCHEMA leaves dates as text, so parseDate can apply the New York time zone.
    const data = yaml.load(match[1], { schema: yaml.CORE_SCHEMA }) ?? {};
    return { ...data, body: match[2] ?? "" };
  } catch (error) {
    throw new Error(`${file}: ${error.message}`);
  }
}

// Drops accents and keeps letters from any script, like the names Pages CMS makes.
export const slugify = (name) =>
  name
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .normalize("NFC")
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, "-")
    .replace(/^-|-$/g, "") || "post";

function readFolder(root, name) {
  const dir = path.join(root, name);
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((file) => file.endsWith(".md") && !file.startsWith("."))
    .map((file) => {
      const item = parseFile(fs.readFileSync(path.join(dir, file), "utf8"), `${name}/${file}`);
      return { ...item, date: parseDate(item.date), rawDate: item.date, slug: slugify(file.slice(0, -3)), file: `${name}/${file}` };
    });
}

export const newestFirst = (a, b) => (b.date ?? 0) - (a.date ?? 0) || String(a.title).localeCompare(String(b.title));

// With preview on (npm run dev), drafts and scheduled posts are included and marked.
export function loadContent(root, { now = new Date(), preview = false } = {}) {
  const posts = readFolder(root, "posts")
    .map((post) => {
      if (!STATUSES.includes(post.status)) {
        console.warn(`::warning::${post.file}: status "${post.status}" is not one of ${STATUSES.join(", ")}, so it is treated as a draft`);
      } else if (post.status === "published" && !post.date) {
        console.warn(`::warning::${post.file}: can't read the date "${post.rawDate}", so it is treated as a draft`);
      }
      return { ...post, state: postState(post, now), url: `/posts/${post.slug}/` };
    })
    .filter((post) => preview || post.state === "published" || post.state === "public-draft")
    .sort(newestFirst);

  const files = new Map();
  for (const { url, file } of posts) {
    if (files.has(url)) throw new Error(`${files.get(url)} and ${file} would both be at ${url}. Rename one of them.`);
    files.set(url, file);
  }

  return {
    posts,
    published: posts.filter((post) => post.state === "published"),
    publicDrafts: posts.filter((post) => post.state === "public-draft"),
    listed: posts.filter((post) => post.state !== "public-draft"),
    research: readFolder(root, "research").sort(newestFirst),
    writing: readFolder(root, "writing").sort(newestFirst),
    fun: readFolder(root, "fun").sort((a, b) => (a.order ?? 999) - (b.order ?? 999)),
  };
}
