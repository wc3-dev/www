// The site is static files, but for one answer worked out on request: /lobbies/list.json, the custom games waiting for
// players on Battle.net, as wc3stats.com lists them. It is passed on from here so that wc3stats is asked once for all
// visitors.

interface Env {
  ASSETS: { fetch(request: Request): Promise<Response> };
}

/** How long it is kept that an answer could not be had, in seconds. */
const keptFailed = 60;

/** Every open lobby with its slots. The plain /gamelist has no slots. */
const lobbyList = "https://api.wc3stats.com/gamelist/all";
/** How long the list is kept, in seconds. The page asks again every 30. */
const keptLobbies = 20;

async function lobbies(): Promise<unknown> {
  const response = await fetch(lobbyList, {
    headers: { accept: "application/json", "user-agent": "wc3.dev" },
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) throw new Error(`wc3stats: ${response.status}`);
  const list: { body?: unknown } = await response.json();
  if (!Array.isArray(list.body)) throw new Error("wc3stats: no list");
  return { body: list.body };
}

/** What each path is answered with, how long that is kept, and what is said when it could not be had. */
const answers: Record<string, { find(): Promise<unknown>; kept: number; failed: string }> = {
  "/lobbies/list.json": { find: lobbies, kept: keptLobbies, failed: "wc3stats did not answer" },
};

export default {
  async fetch(
    request: Request,
    env: Env,
    context: { waitUntil(promise: Promise<unknown>): void },
  ): Promise<Response> {
    const url = new URL(request.url);
    const wanted = Object.hasOwn(answers, url.pathname) ? answers[url.pathname] : undefined;
    if (!wanted) return env.ASSETS.fetch(request);
    if (request.method !== "GET") return new Response(null, { status: 405 });

    const cache = (caches as unknown as { default: Cache }).default;
    // Without the query, which would otherwise ask for a new check each time it changed.
    const key = new Request(url.origin + url.pathname);
    const known = await cache.match(key);
    if (known) return known;

    const answer = await wanted.find().then(
      (found) =>
        Response.json(found, {
          headers: {
            "cache-control": `public, max-age=${Math.min(60, wanted.kept)}, s-maxage=${wanted.kept}`,
          },
        }),
      (error) => {
        console.error(error);
        return Response.json(
          { error: wanted.failed },
          {
            status: 502,
            headers: {
              "cache-control": `public, max-age=0, s-maxage=${Math.min(keptFailed, wanted.kept)}`,
            },
          },
        );
      },
    );
    context.waitUntil(cache.put(key, answer.clone()));
    return answer;
  },
};
