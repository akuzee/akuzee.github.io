import { loadContent, newestFirst } from "../../lib/content.js";
import { fetchSubstack } from "../../lib/substack.js";
import site from "./site.js";

let substack; // fetched once, not on every reload of the local preview

export default async function () {
  const library = loadContent("src/content", { preview: Boolean(process.env.PREVIEW) });
  substack ??= fetchSubstack(`${site.substack}/feed`);

  // A file in src/content/writing wins over the same link coming from the feed.
  const key = (link) => String(link).replace(/[?#].*$/, "").replace(/\/$/, "");
  const known = new Set(library.writing.map((item) => key(item.link)));
  const fromFeed = (await substack).filter((item) => !known.has(key(item.link)));

  const writing = [...library.writing, ...fromFeed, ...library.listed].sort(newestFirst);
  return { ...library, writing };
}
