// Builds the real site from made-up content in a temporary folder and checks what comes out.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";

const repo = path.resolve(import.meta.dirname, "..");

function build(t, files, env = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "site-test-"));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  for (const name of ["src", "lib", "eleventy.config.js", "package.json"]) {
    fs.cpSync(path.join(repo, name), path.join(dir, name), {
      recursive: true,
      filter: (from) => !from.startsWith(path.join(repo, "src/content")) && !from.includes("/images/posts"),
    });
  }
  // The tests must not depend on what is on Substack today.
  fs.writeFileSync(path.join(dir, "lib/substack.js"), "export const fetchSubstack = async () => [];");
  fs.symlinkSync(path.join(repo, "node_modules"), path.join(dir, "node_modules"));
  for (const [name, text] of Object.entries(files)) {
    fs.mkdirSync(path.dirname(path.join(dir, "src", name)), { recursive: true });
    fs.writeFileSync(path.join(dir, "src", name), text);
  }
  execFileSync(path.join(repo, "node_modules/.bin/eleventy"), ["--quiet"], {
    cwd: dir,
    env: { ...process.env, PREVIEW: "", ...env },
    stdio: "pipe",
  });
  const output = path.join(dir, "_site");
  const names = fs.readdirSync(output, { recursive: true, withFileTypes: true }).filter((entry) => entry.isFile());
  return Object.fromEntries(
    names.map((entry) => {
      const file = path.join(entry.parentPath, entry.name);
      return [path.relative(output, file), fs.readFileSync(file, "utf8")];
    }),
  );
}

const post = (word, status, date) =>
  `---\ntitle: "${word} title"\ndate: ${date}\ndescription: "${word} description"\n${status ? `status: ${status}\n` : ""}image: /assets/images/posts/${word}.png\n---\n${word} body\n\n![](/assets/images/posts/${word}-inline.png)\n`;

const inHours = (hours) => new Date(Date.now() + hours * 3_600_000).toISOString();

// The words start with "zz" so that they can't turn up in the real pages.
const files = {};
for (const [word, status, date] of [
  ["zzlivepost", "published", inHours(-1)],
  ["zzeggpost", "public-draft", "2025-12-30"],
  ["zzhiddendraft", "draft", "2020-01-01"],
  ["zzhiddenscheduled", "published", inHours(1)],
  ["zzhiddenunknown", "Published!", "2020-01-01"],
  ["zzhiddenmissing", "", "2020-01-01"],
  ["zzhiddenbaddate", "published", "someday"],
]) {
  files[`content/posts/${word}.md`] = post(word, status, date);
  files[`assets/images/posts/${word}.png`] = word;
  files[`assets/images/posts/${word}-inline.png`] = word;
}
files["content/posts/zzhiddenplain.md"] = "zzhiddenplain, with no settings at all";
files["content/writing/elsewhere.md"] = '---\ntitle: "<script>alert(1)</script>"\ndate: 2025-01-01\nlink: https://a.com\n---\n';

const filesWith = (site, word) => Object.keys(site).filter((name) => name.includes(word) || site[name].includes(word)).sort();

test("hidden posts leave no trace in the built site", (t) => {
  const site = build(t, files);
  assert.deepEqual(filesWith(site, "zzhidden"), []);
});

test("published posts and public drafts appear only where they should", (t) => {
  const site = build(t, files);
  assert.deepEqual(filesWith(site, "zzlivepost"), [
    "assets/images/posts/zzlivepost-inline.png",
    "assets/images/posts/zzlivepost.png",
    "feed.xml",
    "index.html",
    "posts/zzlivepost/index.html",
    "sitemap.xml",
    "writing/index.html",
  ]);
  assert.deepEqual(filesWith(site, "zzeggpost"), [
    "assets/images/posts/zzeggpost-inline.png",
    "assets/images/posts/zzeggpost.png",
    "posts/zzeggpost/index.html",
    "public-drafts/index.html",
  ]);
  assert.match(site["posts/zzeggpost/index.html"], /name="robots" content="noindex"/);
  assert.match(site["public-drafts/index.html"], /name="robots" content="noindex"/);
  assert.doesNotMatch(site["posts/zzlivepost/index.html"], /noindex/);
  assert.doesNotMatch(site["sitemap.xml"], /public-drafts/);
  assert.doesNotMatch(site["robots.txt"], /draft/);
  assert.doesNotMatch(site["writing/index.html"], /<script>alert/);
});

test("the local preview shows drafts and scheduled posts, marked", (t) => {
  const site = build(t, files, { PREVIEW: "1" });
  assert.match(site["posts/zzhiddendraft/index.html"], /class="marker">draft</);
  assert.match(site["posts/zzhiddenscheduled/index.html"], /class="marker">scheduled</);
  assert.match(site["writing/index.html"], /zzhiddendraft/);
  assert.doesNotMatch(site["feed.xml"] + site["sitemap.xml"], /zzhidden/);
});

test("only the images a visible post uses are copied, whatever their names", (t) => {
  const names = ["My Trip/a.png", "photo (1).png", "50% off.png"];
  const site = build(t, {
    ...Object.fromEntries(names.map((name) => [`assets/images/posts/${name}`, "zz"])),
    "assets/images/posts/zzunused.png": "zz",
    "content/posts/a.md": `---
title: a
date: 2025-01-01
status: published
image: /assets/images/posts/My Trip/a.png
---
![](</assets/images/posts/photo (1).png>) ![](</assets/images/posts/50% off.png>)

I keep images in /assets/images/posts/ and [here](/assets/images/posts/).
`,
  });
  assert.deepEqual(
    Object.keys(site).filter((name) => name.startsWith("assets/images/posts")).sort(),
    names.map((name) => `assets/images/posts/${name}`).sort(),
  );
});

test("the site builds with no content at all", (t) => {
  const site = build(t, {});
  for (const page of ["index.html", "about/index.html", "research/index.html", "writing/index.html", "projects/index.html", "for-fun/index.html", "public-drafts/index.html", "404.html"]) {
    assert.ok(site[page], page);
  }
});

test("stylesheets and scripts carry a version, so a new page never uses an old saved one", () => {
  const base = fs.readFileSync("src/_includes/base.njk", "utf8");
  assert.doesNotMatch(base, /(?:href|src)="\/(?:css|js)\//);
});
