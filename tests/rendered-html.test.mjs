import assert from "node:assert/strict";
import test from "node:test";

const workerUrl = new URL("../dist/server/index.js", import.meta.url);

async function render(pathname = "/") {
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}`);
  const { default: worker } = await import(workerUrl.href);
  return worker.fetch(
    new Request(`http://localhost${pathname}`, {
      headers: { accept: "text/html" },
    }),
    {
      ASSETS: {
        fetch: async () => new Response("Not found", { status: 404 }),
      },
    },
    {
      waitUntil() {},
      passThroughOnException() {},
    },
  );
}

test("server-renders the cinematic home content without the starter preview", async () => {
  const response = await render("/");
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);

  const html = await response.text();
  assert.match(html, /<title>A villa journey in motion — Insight<\/title>/i);
  assert.match(html, /A quieter way home\./);
  assert.match(html, /Begin the journey/);
  assert.match(html, /Gesture villa/i);
  assert.match(html, /Meet the people behind the plan\./i);
  assert.match(html, /Eleni Marinos/);
  assert.doesNotMatch(html, /Your site is taking shape|codex-preview/i);
});

test("server-renders every primary public route", async () => {
  const routes = [
    ["/residences", /Homes with/],
    ["/districts", /Choose your/],
    ["/studio", /reading between the plans/i],
    ["/contact", /Start with/],
    ["/privacy", /Permission stays in your hands/i],
    ["/villa", /Gesture-controlled villa/i],
    ["/residences/aster-house", /Aster House/],
  ];

  for (const [pathname, expected] of routes) {
    const response = await render(pathname);
    assert.equal(response.status, 200, pathname);
    assert.match(await response.text(), expected, pathname);
  }
});

test("publishes discovery metadata and explicit camera consent copy", async () => {
  const [robotsResponse, sitemapResponse, villaResponse] = await Promise.all([
    render("/robots.txt"),
    render("/sitemap.xml"),
    render("/villa"),
  ]);

  assert.equal(robotsResponse.status, 200);
  assert.match(await robotsResponse.text(), /Sitemap:/i);
  assert.equal(sitemapResponse.status, 200);
  assert.match(await sitemapResponse.text(), /residences\/aster-house/i);

  const villa = await villaResponse.text();
  assert.match(villa, /Camera starts only after your click/i);
  assert.match(villa, /Nothing is recorded/i);
  assert.match(villa, /Use screen controls/i);
});
