// Anime Vault "Trending Today" click counter
// Worker: anime-vault-trending (https://anime-vault-trending.itsawful911.workers.dev)
// Storage: Workers KV namespace ANIME_TRENDING, bound as TRENDING.
//   One key per anime id: "click:anime-123" -> value "42", metadata {count: 42}.
//   Count is mirrored in metadata so /trending needs only one KV list call
//   (no per-key gets; free plan caps subrequests at 50/request and
//   KV list operations at 1,000/day).
// /trending responses are cached at the edge for 5 minutes (per colo) to stay
//   well under the KV list limit on a high-traffic homepage.
// Note: KV is eventually consistent and increment is read-modify-write, so
// concurrent clicks can occasionally undercount and a new click may take
// up to ~60s to appear in /trending. Acceptable for a trending preview.

const ID_RE = /^anime-\d{1,3}$/;
const TRENDING_CACHE_SECONDS = 300;

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
  "Access-Control-Max-Age": "86400",
};

function json(body, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", ...CORS, ...extraHeaders },
  });
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: CORS });
    }

    if (url.pathname === "/click" && request.method === "POST") {
      const id = url.searchParams.get("id") || "";
      if (!ID_RE.test(id)) {
        return json({ ok: false, error: "invalid id" }, 400);
      }
      const key = `click:${id}`;
      try {
        const current = parseInt((await env.TRENDING.get(key)) || "0", 10) || 0;
        const count = current + 1;
        await env.TRENDING.put(key, String(count), { metadata: { count } });
        return json({ ok: true, id, count });
      } catch (e) {
        // e.g. free-plan KV write quota (1,000/day) exhausted
        return json({ ok: false, id, error: "storage unavailable" }, 503);
      }
    }

    if (url.pathname === "/trending" && request.method === "GET") {
      const cache = caches.default;
      const cacheKey = new Request(url.origin + "/trending", { method: "GET" });
      const cached = await cache.match(cacheKey);
      if (cached) return cached;

      let response;
      try {
        const entries = [];
        let cursor;
        do {
          const page = await env.TRENDING.list({ prefix: "click:", limit: 1000, cursor });
          for (const k of page.keys) {
            const id = k.name.slice("click:".length);
            if (!ID_RE.test(id)) continue;
            const count = (k.metadata && k.metadata.count) || 0;
            if (count > 0) entries.push({ id, count });
          }
          cursor = page.list_complete ? undefined : page.cursor;
        } while (cursor);

        entries.sort((a, b) => b.count - a.count);
        response = json(
          { updated: new Date().toISOString(), top: entries.slice(0, 20) },
          200,
          { "Cache-Control": `public, max-age=${TRENDING_CACHE_SECONDS}` }
        );
      } catch (e) {
        // Degrade gracefully (frontend keeps its seeded order) instead of 500ing.
        response = json({ updated: new Date().toISOString(), top: [], error: "storage unavailable" });
      }
      ctx.waitUntil(cache.put(cacheKey, response.clone()));
      return response;
    }

    return json({ ok: false, error: "not found" }, 404);
  },
};
