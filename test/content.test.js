import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { loadContent, parseDate, parseFile, postState, slugify } from "../lib/content.js";

const utc = (value) => parseDate(value)?.toISOString();

test("a date or time without a zone is New York time, winter and summer", () => {
  assert.equal(utc("2026-01-15"), "2026-01-15T05:00:00.000Z");
  assert.equal(utc("2026-07-15"), "2026-07-15T04:00:00.000Z");
  assert.equal(utc("2026-01-15T09:00"), "2026-01-15T14:00:00.000Z");
  assert.equal(utc("2026-07-15 09:00:00"), "2026-07-15T13:00:00.000Z");
});

test("the days when the clocks change", () => {
  // March 8, 2026: 2:00 becomes 3:00
  assert.equal(utc("2026-03-08T01:59"), "2026-03-08T06:59:00.000Z");
  assert.equal(utc("2026-03-08T02:30"), "2026-03-08T07:30:00.000Z"); // skipped hour: 3:30 summer time
  assert.equal(utc("2026-03-08T03:00"), "2026-03-08T07:00:00.000Z");
  // November 1, 2026: 2:00 becomes 1:00
  assert.equal(utc("2026-11-01"), "2026-11-01T04:00:00.000Z");
  assert.equal(utc("2026-11-01T03:00"), "2026-11-01T08:00:00.000Z");
});

test("an explicit zone is respected, including the format Pages CMS saves", () => {
  assert.equal(utc("2026-01-15T09:00-05:00"), "2026-01-15T14:00:00.000Z");
  assert.equal(utc("2026-07-15T09:00-04:00"), "2026-07-15T13:00:00.000Z");
  assert.equal(utc("2026-07-15T09:00:00Z"), "2026-07-15T09:00:00.000Z");
});

test("unreadable dates are rejected", () => {
  for (const value of ["", undefined, null, 2026, "2026", "09:00", "soon", "2026-13-01", "2026-02-30"]) {
    assert.equal(parseDate(value), null, String(value));
  }
});

test("dates reach the parser as written, quoted or not", () => {
  for (const date of ["2026-01-15 09:00:00", '"2026-01-15 09:00:00"', "2026-01-15T09:00-05:00"]) {
    const post = parseFile(`---\ntitle: a --- b\ndate: ${date}\n---\nbody\n`, "x.md");
    assert.equal(utc(post.date), "2026-01-15T14:00:00.000Z");
    assert.equal(post.title, "a --- b");
    assert.equal(post.body, "body\n");
  }
});

test("a file with broken settings is named in the error", () => {
  assert.throws(() => parseFile("---\ntitle: a: b\n---\n", "posts/x.md"), /posts\/x\.md/);
});

test("only a published post whose time has come is published", () => {
  const now = parseDate("2026-07-15T09:00");
  const state = (status, date) => postState({ status, date: parseDate(date) }, now);
  assert.equal(state("published", "2026-07-15T08:59"), "published");
  assert.equal(state("published", "2026-07-15T09:00"), "published");
  assert.equal(state("published", "2026-07-15T09:01"), "scheduled");
  assert.equal(state("published", "2026-07-15"), "published");
  assert.equal(state("published", "2026-07-16"), "scheduled");
  assert.equal(state("published", "not a date"), "draft");
  assert.equal(state("public-draft", "2999-01-01"), "public-draft");
  for (const status of ["draft", "Published", "publish", "", true, null, undefined, ["published"]]) {
    assert.equal(state(status, "2020-01-01"), "draft", String(status));
  }
});

test("addresses keep letters from any script and are never empty", () => {
  assert.equal(slugify("My Café, Post"), "my-cafe-post");
  assert.equal(slugify("日本語 ガイド"), "日本語-ガイド");
  assert.equal(slugify("привет"), "привет");
  assert.equal(slugify("!!!"), "post");
});

test("two posts at the same address are both named in the error", (t) => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "content-test-"));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  fs.mkdirSync(path.join(root, "posts"));
  for (const file of ["My Post.md", "my-post.md"]) {
    fs.writeFileSync(path.join(root, "posts", file), "---\nstatus: public-draft\n---\n");
  }
  assert.throws(() => loadContent(root), /posts\/My Post\.md and posts\/my-post\.md/);
});
