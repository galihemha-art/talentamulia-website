import { afterAll, afterEach, beforeAll, beforeEach, expect, test } from "bun:test";
import { createServer } from "vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import tsConfigPaths from "vite-tsconfig-paths";

const originalFetch = globalThis.fetch;
let vite;
let server;
let wordpress;

beforeAll(async () => {
  // Load the real source entry through Vite so TanStack's virtual router,
  // manifest, and Start modules resolve exactly as they do during SSR.
  vite = await createServer({
    configFile: false,
    root: process.cwd(),
    server: { middlewareMode: true },
    appType: "custom",
    plugins: [
      tsConfigPaths({ projects: [`${process.cwd()}/tsconfig.json`] }),
      tanstackStart({ server: { entry: "server" } }),
      viteReact(),
    ],
  });
  ({ default: server } = await vite.ssrLoadModule("/src/server.ts"));
});

beforeEach(async () => {
  wordpress = await vite.ssrLoadModule("/src/lib/wordpress.ts");
  wordpress.resetWordPressRequestStateForTests();
});

afterEach(() => {
  globalThis.fetch = originalFetch;
});

afterAll(async () => {
  await vite.close();
});

const json = (body) => new Response(JSON.stringify(body), {
  headers: { "Content-Type": "application/json" },
});

function requestArticle(slug) {
  return server.fetch(
    new Request(`http://localhost/artikel/${slug}`, { headers: { Accept: "text/html" } }),
    {},
    {},
  );
}

test("SSR returns 503 with retry and no-store headers when WordPress is unavailable", async () => {
  globalThis.fetch = async () => new Response("Unavailable", { status: 503 });

  const response = await requestArticle("wordpress-unavailable");
  const body = await response.text();

  expect(response.status).toBe(503);
  expect(response.headers.get("Retry-After")).toBe("120");
  expect(response.headers.get("Cache-Control")).toBe("no-store");
  expect(body).toContain("Something went wrong on our end.");
});

test("SSR returns 404 and noindex when WordPress successfully answers with no matching post", async () => {
  globalThis.fetch = async () => json([]);

  const response = await requestArticle("slug-that-does-not-exist");
  const body = await response.text();

  expect(response.status).toBe(404);
  expect(body).toContain('name="robots"');
  expect(body).toContain('content="noindex"');
});

test("SSR returns 200 for a valid WordPress post", async () => {
  const post = {
    id: 1,
    slug: "valid-ssr-post",
    date: "2026-12-01T00:00:00",
    modified: "2026-12-01T00:00:00",
    status: "publish",
    link: "https://cms.talentamulia.co.id/valid-ssr-post",
    title: { rendered: "Artikel uji SSR" },
    excerpt: { rendered: "Ringkasan artikel uji." },
    content: { rendered: "<p>Isi artikel uji.</p>" },
    author: 1,
    categories: [],
    featured_media: 0,
  };

  globalThis.fetch = async (input) => {
    const url = new URL(typeof input === "string" ? input : input.url);
    if (url.pathname.endsWith("/wp-json/wp/v2/posts")) {
      return json(url.searchParams.get("slug") === post.slug ? [post] : []);
    }
    if (url.pathname.endsWith("/wp-json/wp/v2/categories")) return json([]);
    if (url.pathname.endsWith("/wp-json/wp/v2/users/1")) return json({ id: 1, name: "Editor" });
    throw new Error(`Unexpected WordPress request: ${url}`);
  };

  const response = await requestArticle(post.slug);
  const body = await response.text();

  expect(response.status).toBe(200);
  expect(body).toContain("Artikel uji SSR");
});

test("SSR keeps the broken-slug merge redirect as a 301", async () => {
  globalThis.fetch = async () => { throw new Error("WordPress must not be called for a redirect"); };

  const response = await requestArticle("__trashed-5");
  await response.text();

  expect(response.status).toBe(301);
  expect(response.headers.get("Location")).toBe(
    "/artikel/kapan-perusahaan-membutuhkan-pemetaan-talenta-bukan-sekadar-psikotes",
  );
});
