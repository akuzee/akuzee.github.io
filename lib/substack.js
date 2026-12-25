// Pulls posts from a Substack RSS feed. Everything in the feed is untrusted:
// text is reduced to plain text here and escaped again by the templates.
import { XMLParser } from "fast-xml-parser";
import { decodeHTML } from "entities";

const parser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: "",
  parseTagValue: false,
  isArray: (name) => name === "item",
});

const text = (value) => {
  const raw = typeof value === "object" ? value?.["#text"] : value;
  return decodeHTML(String(raw ?? "")).replace(/\s+/g, " ").trim();
};

export function webUrl(value) {
  try {
    const url = new URL(String(value ?? "").trim());
    return ["http:", "https:"].includes(url.protocol) ? url.href : null;
  } catch {
    return null;
  }
}

export function parseFeed(xml) {
  const channel = parser.parse(xml)?.rss?.channel;
  if (channel === undefined) throw new Error("not an RSS feed");
  return (channel.item ?? []).flatMap((item) => {
    const title = text(item.title);
    const link = webUrl(text(item.link));
    if (!title || !link) return [];
    const date = new Date(text(item.pubDate));
    const enclosure = [item.enclosure].flat()[0];
    return [
      {
        title,
        link,
        description: text(item.description),
        date: Number.isNaN(date.getTime()) ? null : date,
        source: "Substack",
        image: enclosure?.type?.startsWith("image/") ? webUrl(enclosure.url) : null,
        alt: "",
      },
    ];
  });
}

// Never throws: if Substack is slow or down, the site builds without its posts.
export async function fetchSubstack(url, { timeout = 10_000 } = {}) {
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(timeout) });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return parseFeed(await response.text());
  } catch (error) {
    // "::warning::" makes GitHub show this on the run's summary page.
    console.warn(`::warning::Could not read ${url} (${error.message}). Building without Substack posts.`);
    return [];
  }
}
