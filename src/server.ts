import "./lib/error-capture";

import { consumeLastCapturedError } from "./lib/error-capture";
import { renderErrorPage } from "./lib/error-page";

// Cloudflare Workers don't provide a global `process`, but TanStack Start's
// bundled runtime reads `process.env.*` at module scope. `nodejs_compat`
// alone isn't reliably injecting it ahead of module evaluation in all
// environments, so we polyfill defensively here, then resync per-request
// from the real Worker `env` bindings (Workers env vars are not ambient
// globals — they only exist on the per-request `env` object).
if (typeof (globalThis as any).process === "undefined") {
  (globalThis as any).process = { env: {} };
}

function syncProcessEnv(env: unknown) {
  if (env && typeof env === "object") {
    Object.assign((globalThis as any).process.env, env as Record<string, string>);
  }
}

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
async function normalizeCatastrophicSsrResponse(response: Response): Promise<Response> {
  if (response.status < 500) return response;
  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.includes("application/json")) return response;

  const body = await response.clone().text();
  if (!body.includes('"unhandled":true') || !body.includes('"message":"HTTPError"')) {
    return response;
  }

  const captured = consumeLastCapturedError() ?? new Error(`h3 swallowed SSR error: ${body}`);
  console.error(captured);
  // TEMP DEBUG: show the real error instead of the friendly page so we can
  // see what's actually failing. Remove this block once fixed.
  return new Response(debugErrorBody(captured), {
    status: 500,
    headers: { "content-type": "text/plain; charset=utf-8" },
  });
}

function debugErrorBody(error: unknown): string {
  if (error instanceof Error) {
    return `DEBUG ERROR\n\nname: ${error.name}\nmessage: ${error.message}\n\nstack:\n${error.stack ?? "(no stack)"}`;
  }
  return `DEBUG ERROR (non-Error thrown)\n\n${String(error)}`;
}

export default {
  async fetch(request: Request, env: unknown, ctx: unknown) {
    try {
      syncProcessEnv(env);
      const handler = await getServerEntry();
      const response = await handler.fetch(request, env, ctx);
      return await normalizeCatastrophicSsrResponse(response);
    } catch (error) {
      console.error(error);
      // TEMP DEBUG: show the real error instead of the friendly page.
      return new Response(debugErrorBody(error), {
        status: 500,
        headers: { "content-type": "text/plain; charset=utf-8" },
      });
    }
  },
};
