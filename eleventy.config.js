import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { decodeHTML } from "entities";
import MarkdownIt from "markdown-it";
import { DateTime } from "luxon";
import { loadContent, ZONE } from "./lib/content.js";
import site from "./src/_data/site.js";

const md = new MarkdownIt({ html: true, linkify: true });
// The post title is the only h1 on a page, so "# heading" in a post becomes an h2.
md.core.ruler.push("no_h1", (state) => {
  for (const token of state.tokens) if (token.tag === "h1") token.tag = "h2";
});

const webUrl = (url) => new URL(url, site.url).href;
const inNewYork = (date) => DateTime.fromJSDate(date, { zone: ZONE }).setLocale("en-US");

// Copies only the images that a visible post uses, so images of hidden posts stay off the site.
function copyPostImages({ directories }) {
  const { posts } = loadContent("src/content", { preview: Boolean(process.env.PREVIEW) });
  const folder = "/assets/images/posts/";
  for (const post of posts) {
    const inBody = [...md.render(post.body).matchAll(/\b(?:src|href)=(["'])(.*?)\1/g)].map((match) => decodeHTML(match[2]));
    for (const link of [post.image, ...inBody]) {
      if (!link || !URL.canParse(link, site.url)) continue;
      const url = new URL(link, site.url);
      if (url.origin !== site.url || !url.pathname.startsWith(folder)) continue;
      let name;
      try {
        name = decodeURIComponent(url.pathname.slice(folder.length));
      } catch {
        console.warn(`::warning::${post.file}: can't read the image address ${link}`);
        continue;
      }
      const file = path.join(folder, path.normalize(`/${name}`));
      const from = path.join("src", file);
      if (fs.statSync(from, { throwIfNoEntry: false })?.isFile()) fs.cpSync(from, path.join(directories.output, file));
      else console.warn(`::warning::${post.file}: image not found: ${from}`);
    }
  }
}

export default function (config) {
  config.ignores.add("src/content"); // read by lib/content.js instead
  config.addWatchTarget("src/content");
  config.addWatchTarget("lib");

  config.addPassthroughCopy("src/css");
  config.addPassthroughCopy("src/js");
  config.addPassthroughCopy("src/assets", { filter: ["**/*", "!images/posts/**"] });
  config.on("eleventy.after", copyPostImages);

  config.addFilter("markdown", (text) => md.render(text ?? ""));
  // A changed stylesheet or script gets a new address, so nobody sees a new page with an old saved one.
  config.addFilter("versioned", (url) =>
    `${url}?v=${crypto.createHash("sha256").update(fs.readFileSync(path.join("src", url))).digest("hex").slice(0, 10)}`);
  config.addFilter("webUrl", webUrl);
  config.addFilter("absoluteUrls", (html) => html.replace(/\b(href|src)="\/(?!\/)/g, `$1="${site.url}/`));
  config.addFilter("joinText", (parts) => parts.filter(Boolean).join(", "));
  config.addFilter("longDate", (date) => inNewYork(date).toLocaleString(DateTime.DATE_FULL));
  config.addFilter("dateTime", (date) => inNewYork(date).toLocaleString(DateTime.DATETIME_FULL));
  config.addFilter("isoDate", (date) => date.toISOString());

  return { dir: { input: "src", output: "_site" } };
}
