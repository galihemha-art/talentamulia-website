import "./lib/error-capture";

import { consumeLastCapturedError } from "./lib/error-capture";
import { renderErrorPage } from "./lib/error-page";
import { WordPressUnavailableError } from "./lib/wordpress-unavailable";

const WORDPRESS_RETRY_AFTER_SECONDS = "120";

type ServerEntry = {
  fetch: (request: Request, env: unknown, ctx: unknown) => Promise<Response> | Response;
};

let serverEntryPromise: Promise<ServerEntry> | undefined;

async function getServerEntry(): Promise<ServerEntry> {
  if (!serverEntryPromise) {
    serverEntryPromise = import("@tanstack/react-start/server-entry").then(
      (m) => (m.default ?? m) as ServerEntry,
    );
  }
  return serverEntryPromise;
}

// h3 swallows in-handler throws into a normal 500 Response with body
// {"unhandled":true,"message":"HTTPError"} — try/catch alone never fires for those.
async function normalizeCatastrophicSsrResponse(response: Response, capturedError: unknown): Promise<Response> {
  if (response.status < 500) return response;
  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.includes("application/json")) return response;

  const body = await response.clone().text();
  if (!isH3SwallowedErrorBody(body)) return response;

  console.error(capturedError ?? new Error(`h3 swallowed SSR error: ${body}`));
  return new Response(renderErrorPage(), {
    status: 500,
    headers: { "content-type": "text/html; charset=utf-8" },
  });
}

function wordPressUnavailableResponse(response: Response): Response {
  const headers = new Headers(response.headers);
  headers.set("Retry-After", WORDPRESS_RETRY_AFTER_SECONDS);
  headers.set("Cache-Control", "no-store");
  return new Response(response.body, { status: 503, headers });
}

function isH3SwallowedErrorBody(body: string): boolean {
  try {
    const payload = JSON.parse(body) as { unhandled?: unknown; message?: unknown };
    return payload.unhandled === true && payload.message === "HTTPError";
  } catch {
    return false;
  }
}

export default {
  async fetch(request: Request, env: unknown, ctx: unknown) {
    try {
      const handler = await getServerEntry();
      const response = await handler.fetch(request, env, ctx);
      const capturedError = consumeLastCapturedError();
      const normalized = await normalizeCatastrophicSsrResponse(response, capturedError);
      if (response.status === 500 && capturedError instanceof WordPressUnavailableError) {
        return wordPressUnavailableResponse(normalized);
      }
      return normalized;
    } catch (error) {
      console.error(error);
      if (error instanceof WordPressUnavailableError) {
        return new Response(renderErrorPage(), {
          status: 503,
          headers: {
            "content-type": "text/html; charset=utf-8",
            "Retry-After": WORDPRESS_RETRY_AFTER_SECONDS,
            "Cache-Control": "no-store",
          },
        });
      }
      return new Response(renderErrorPage(), {
        status: 500,
        headers: { "content-type": "text/html; charset=utf-8" },
      });
    }
  },
};
