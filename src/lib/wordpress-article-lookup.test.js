import { afterEach, expect, test } from "bun:test";
import { fetchArticleBySlug } from "./wordpress";

const originalFetch = globalThis.fetch;
afterEach(() => { globalThis.fetch = originalFetch; });

const json = (body) => new Response(JSON.stringify(body), { headers: { "Content-Type": "application/json" } });

// Order matters: the module keeps a failure counter, so the passing read runs first.
test("a slug WordPress answers with no match is reported as missing, not as an error", async () => {
  globalThis.fetch = (async () => json([]));
  expect(await fetchArticleBySlug("slug-yang-tidak-ada-di-wordpress")).toBeNull();
});

test("a failed WordPress response throws instead of reporting the article missing", async () => {
  globalThis.fetch = (async () => new Response("Unavailable", { status: 503 }));
  await expect(fetchArticleBySlug("artikel-yang-ada-di-wordpress")).rejects.toThrow("Artikel WordPress tidak dapat diakses");
});

test("a network error during the article request throws instead of reporting the article missing", async () => {
  globalThis.fetch = (async () => { throw new Error("network down"); });
  await expect(fetchArticleBySlug("artikel-lain-yang-ada")).rejects.toThrow("Artikel WordPress tidak dapat diakses");
});
