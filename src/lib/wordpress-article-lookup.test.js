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

// Runs after the two failures above, so the breaker is open here.
test("the circuit breaker fails fast while open and lets requests through again after 30 seconds", async () => {
  const realNow = Date.now;
  let calls = 0;
  globalThis.fetch = (async () => { calls += 1; return json([]); });
  try {
    await expect(fetchArticleBySlug("saat-breaker-terbuka")).rejects.toThrow("Artikel WordPress tidak dapat diakses");
    expect(calls).toBe(0);

    const later = realNow() + 31_000;
    Date.now = () => later;
    expect(await fetchArticleBySlug("setelah-jeda-30-detik")).toBeNull();
    expect(calls).toBe(1);

    // One success closed the breaker: a single new failure does not reopen it.
    globalThis.fetch = (async () => new Response("Unavailable", { status: 503 }));
    await expect(fetchArticleBySlug("gagal-sekali")).rejects.toThrow();
    globalThis.fetch = (async () => { calls += 1; return json([]); });
    expect(await fetchArticleBySlug("berhasil-lagi")).toBeNull();
    expect(calls).toBe(2);
  } finally {
    Date.now = realNow;
  }
});
