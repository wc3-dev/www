// The site is static files, but for two answers worked out on request:
// - /archive/swarm.json: who is sharing the asset archive's torrent right now, which the archive page shows as its
//   network health page.
// - /lobbies/list.json: the custom games waiting for players on Battle.net, as wc3stats.com lists them. It is passed on
//   from here so that wc3stats is asked once for all visitors.

import { connect } from "cloudflare:sockets";
import archive from "../src/lib/archive/summary.json";

interface Env {
  ASSETS: { fetch(request: Request): Promise<Response> };
}

// The only one of the torrent's trackers that also answers over HTTP. A Worker cannot send UDP.
const tracker = "http://tracker.opentrackr.org:1337/announce";
const pieces = Math.ceil(archive.size / archive.pieceLength);

/** How long an answer is kept, in seconds. A failed check is tried again sooner. */
const kept = 600;
const keptFailed = 60;

// The tracker lists whoever asks it as a peer. Asking from a port no client uses tells those entries from real ones.
const ownPort = 1;
const mostPeers = 60;
// A Worker may hold six connections at once.
const atOnce = 5;
const peerTime = 3000;
const totalTime = 12000;

type Bencoded = number | Uint8Array | Bencoded[] | { [key: string]: Bencoded };

const latin1 = (bytes: Uint8Array) => Array.from(bytes, (b) => String.fromCharCode(b)).join("");

function decode(bytes: Uint8Array): Bencoded {
  let at = 0;
  const until = (end: string) => {
    const stop = bytes.indexOf(end.charCodeAt(0), at);
    if (stop < 0) throw new Error("cut short");
    const text = latin1(bytes.subarray(at, stop));
    at = stop + 1;
    return text;
  };
  const value = (): Bencoded => {
    const kind = String.fromCharCode(bytes[at]);
    if (kind === "i") {
      at++;
      return Number(until("e"));
    }
    if (kind === "l") {
      const list: Bencoded[] = [];
      for (at++; bytes[at] !== 0x65; ) list.push(value());
      at++;
      return list;
    }
    if (kind === "d") {
      const entries: { [key: string]: Bencoded } = {};
      for (at++; bytes[at] !== 0x65; ) {
        const key = latin1(value() as Uint8Array);
        entries[key] = value();
      }
      at++;
      return entries;
    }
    const length = Number(until(":"));
    if (!Number.isInteger(length) || at + length > bytes.length) throw new Error("not bencoded");
    at += length;
    return bytes.subarray(at - length, at);
  };
  return value();
}

interface Peer {
  hostname: string;
  port: number;
}

/** Peers as trackers pack them: an address of 4 or 16 bytes, then a port of 2. */
function unpack(packed: Bencoded | undefined, width: 4 | 16): Peer[] {
  const peers: Peer[] = [];
  if (!(packed instanceof Uint8Array)) return peers;
  const view = new DataView(packed.buffer, packed.byteOffset, packed.byteLength);
  for (let at = 0; at + width + 2 <= packed.length; at += width + 2) {
    const hostname =
      width === 4
        ? packed.subarray(at, at + 4).join(".")
        : `[${Array.from({ length: 8 }, (_, i) => view.getUint16(at + i * 2).toString(16)).join(":")}]`;
    peers.push({ hostname, port: view.getUint16(at + width) });
  }
  return peers;
}

async function announce(peerId: string, event: "started" | "stopped") {
  const hash = archive.infoHash.replace(/../g, "%$&");
  const response = await fetch(
    `${tracker}?info_hash=${hash}&peer_id=${peerId}&port=${ownPort}&uploaded=0&downloaded=0&left=1` +
      `&compact=1&numwant=200&event=${event}`,
    { signal: AbortSignal.timeout(8000) },
  );
  if (!response.ok) throw new Error(`tracker: ${response.status}`);
  const answer = decode(new Uint8Array(await response.arrayBuffer()));
  if (typeof answer !== "object" || !("complete" in answer)) throw new Error("tracker: no counts");
  return {
    seeds: Number(answer.complete),
    leechers: Number(answer.incomplete),
    peers: [...unpack(answer.peers, 4), ...unpack(answer.peers6, 16)],
  };
}

/** Asks a peer which pieces it has, as one bit each. Nothing if it cannot be reached. */
async function ask({ hostname, port }: Peer, peerId: string): Promise<Uint8Array | undefined> {
  const socket = connect({ hostname, port });
  // Closing the socket ends the read below, whatever it is waiting for.
  const close = () => void socket.close().catch(() => {});
  let late = () => {};
  // Except while still connecting, which goes on until the system gives up.
  const tooLate = new Promise<never>((_, reject) => {
    late = () => reject(new Error("timed out"));
  });
  tooLate.catch(() => {});
  let timer = setTimeout(() => {
    late();
    close();
  }, peerTime);
  socket.opened.catch(() => {});
  socket.closed.catch(() => {});

  let bits: Uint8Array | undefined;
  try {
    await Promise.race([socket.opened, tooLate]);
    const writer = socket.writable.getWriter();
    const hello = new Uint8Array(68);
    hello[0] = 19;
    hello.set(new TextEncoder().encode("BitTorrent protocol"), 1);
    hello.set(archive.infoHash.match(/../g)?.map((byte) => Number.parseInt(byte, 16)) ?? [], 28);
    hello.set(new TextEncoder().encode(peerId), 48);
    await writer.write(hello);

    const reader = socket.readable.getReader();
    let data = new Uint8Array(0);
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      const joined = new Uint8Array(data.length + value.length);
      joined.set(data);
      joined.set(value, data.length);
      data = joined;

      if (!bits) {
        if (data.length < 68) continue;
        if (data.subarray(28, 48).some((byte, i) => byte !== hello[28 + i])) return;
        // One that says nothing of its pieces has none yet.
        bits = new Uint8Array(Math.ceil(pieces / 8));
        data = data.slice(68);
      }
      while (data.length >= 4) {
        const view = new DataView(data.buffer, data.byteOffset, data.byteLength);
        const length = view.getUint32(0);
        if (length > bits.length + 1024) return bits;
        if (data.length < 4 + length) break;
        const id = length ? data[4] : -1;
        if (id === 5 && length === bits.length + 1) {
          bits.set(data.subarray(5, 4 + length));
          // Some clients leave a few pieces out of this and name them right after it.
          clearTimeout(timer);
          timer = setTimeout(close, 400);
        } else if (id === 4 && length === 5) {
          const piece = view.getUint32(5);
          if (piece < pieces) bits[piece >> 3] |= 128 >> (piece & 7);
        }
        data = data.slice(4 + length);
      }
    }
  } catch {
    // Refused, timed out or cut off: what it said until then still counts.
  } finally {
    clearTimeout(timer);
    close();
  }
  return bits;
}

async function swarm() {
  const peerId = `-WD0001-${crypto.randomUUID().replaceAll("-", "").slice(0, 12)}`;
  const { seeds, leechers, peers } = await announce(peerId, "started");
  const real = peers.filter((peer) => peer.port !== ownPort && peer.port !== 0);

  // How many peers without the whole torrent have each piece.
  const copies = new Uint16Array(pieces);
  let reached = 0;
  let whole = 0;
  const queue = real.slice(0, mostPeers);
  const end = Date.now() + totalTime;
  await Promise.all(
    Array.from({ length: atOnce }, async () => {
      while (Date.now() < end) {
        const peer = queue.shift();
        if (!peer) return;
        const bits = await ask(peer, peerId);
        if (!bits) continue;
        reached++;
        const has = (piece: number) => (bits[piece >> 3] >> (7 - (piece & 7))) & 1;
        let count = 0;
        for (let piece = 0; piece < pieces; piece++) count += has(piece);
        if (count === pieces) whole++;
        else if (count) for (let piece = 0; piece < pieces; piece++) copies[piece] += has(piece);
      }
    }),
  );
  await announce(peerId, "stopped").catch(() => {});

  // Runs of pieces with the same count, since most have the same as the one before.
  const runs: [copies: number, length: number][] = [];
  for (const count of copies) {
    const last = runs.at(-1);
    if (last?.[0] === count) last[1]++;
    else runs.push([count, 1]);
  }
  return {
    infoHash: archive.infoHash,
    checked: new Date().toISOString(),
    seeds: Math.max(seeds, whole),
    leechers: Math.max(0, leechers - (peers.length - real.length)),
    reached,
    partial: runs,
  };
}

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
  "/archive/swarm.json": { find: swarm, kept, failed: "The tracker did not answer" },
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
