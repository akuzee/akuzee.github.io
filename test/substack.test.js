import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import http from "node:http";
import { fetchSubstack, parseFeed } from "../lib/substack.js";

const feed = (items) => `<rss version="2.0"><channel><title>t</title>${items}</channel></rss>`;

test("reads a real Substack feed", () => {
  const posts = parseFeed(fs.readFileSync(new URL("fixtures/substack-feed.xml", import.meta.url), "utf8"));
  assert.equal(posts.length, 3);
  assert.equal(posts[0].title, "How much of AI’s mathematical ability is selection bias?");
  assert.equal(posts[0].link, "https://mitfuturetech.substack.com/p/how-much-of-ais-mathematics-ability");
  assert.equal(posts[0].date.toISOString(), "2026-10-05T19:43:37.000Z");
  assert.match(posts[0].description, /Wikipedia’s list/);
  assert.match(posts[0].image, /^https:\/\/substack-post-media/);
});

test("a feed with no posts gives an empty list", () => {
  assert.deepEqual(parseFeed(feed("")), []);
});

test("a post without an image, description or valid date still works", () => {
  const [post] = parseFeed(feed("<item><title>Hi</title><link>https://a.com/p/x</link><pubDate>?</pubDate></item>"));
  assert.deepEqual([post.title, post.image, post.description, post.date], ["Hi", null, "", null]);
});

test("links and images that are not http(s) are dropped", () => {
  assert.deepEqual(parseFeed(feed("<item><title>x</title><link>javascript:alert(1)</link></item>")), []);
  const [post] = parseFeed(
    feed('<item><title>x</title><link>https://a.com/</link><enclosure url="data:image/svg+xml,x" type="image/svg+xml"/></item>'),
  );
  assert.equal(post.image, null);
});

test("a feed that fails, stalls or isn't a feed never throws", async (t) => {
  t.mock.method(console, "warn", () => {});
  const server = http.createServer((request, response) => {
    if (request.url === "/error") response.writeHead(500).end();
    if (request.url === "/html") response.end("<html><body>hello</body></html>");
    // "/slow" never answers
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  t.after(() => (server.closeAllConnections(), server.close()));
  const base = `http://127.0.0.1:${server.address().port}`;
  for (const path of ["/error", "/html", "/slow"]) {
    assert.deepEqual(await fetchSubstack(base + path, { timeout: 200 }), [], path);
  }
  assert.equal(console.warn.mock.callCount(), 3);
});
