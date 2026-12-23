// How well seeded the archive's torrent is, as worker/index.ts last found it, and what that makes of each resource.

import { archive, type Resource } from "./catalog.ts";

export interface Swarm {
  infoHash: string;
  /** When the tracker and the peers were asked. */
  checked: string;
  /** How many peers have the whole torrent, and how many have less. */
  seeds: number;
  leechers: number;
  /** How many of them answered when asked what they have. */
  reached: number;
  /** How many of those with less than the whole have each piece, as runs of pieces with the same count. */
  partial: [copies: number, length: number][];
}

export const healths = ["healthy", "vulnerable", "critical", "seedless"] as const;
export type Health = (typeof healths)[number];

export const healthNames: Record<Health, [name: string, seeds: string]> = {
  healthy: ["Likely healthy", "15+ seeds"],
  vulnerable: ["Vulnerable", "6–14 seeds"],
  critical: ["Critical", "1–5 seeds"],
  seedless: ["Seedless", "0 seeds"],
};

export function health(seeds: number): Health {
  if (seeds >= 15) return "healthy";
  if (seeds > 5) return "vulnerable";
  return seeds > 0 ? "critical" : "seedless";
}

export async function loadSwarm(): Promise<Swarm> {
  // Cloudflare tells browsers to keep it for hours, so the browser's own copy is passed over.
  const response = await fetch("/archive/swarm.json", { cache: "no-cache" });
  if (!response.ok) throw new Error(`swarm.json: ${response.status}`);
  const swarm: Swarm = await response.json();
  // An answer kept from before the torrent changed says nothing of this one's pieces.
  if (swarm.infoHash !== archive.infoHash) throw new Error("swarm.json: another torrent");
  return swarm;
}

/** How many peers have all of each resource, by its position. */
export function countSeeds(resources: Resource[], swarm: Swarm): Uint16Array {
  const copies = new Uint16Array(Math.ceil(archive.size / archive.pieceLength));
  let at = 0;
  for (const [count, length] of swarm.partial) {
    copies.fill(count, at, at + length);
    at += length;
  }
  const seeds = new Uint16Array(resources.length);
  for (const { position, start, size } of resources) {
    const last = Math.floor((start + Math.max(size, 1) - 1) / archive.pieceLength);
    // The least of its pieces, so a peer that is still downloading it does not count as having it.
    let least = Number.POSITIVE_INFINITY;
    for (let piece = Math.floor(start / archive.pieceLength); piece <= last; piece++)
      least = Math.min(least, copies[piece]);
    seeds[position] = swarm.seeds + least;
  }
  return seeds;
}

/** How many resources there are of each health. */
export function countHealth(seeds: Iterable<number>): Record<Health, number> {
  const counts: Record<Health, number> = { healthy: 0, vulnerable: 0, critical: 0, seedless: 0 };
  for (const n of seeds) counts[health(n)]++;
  return counts;
}

/** The fewest copies any piece has, and the share of pieces that have more. */
export function spread(swarm: Swarm): { fewest: number; more: number } {
  const fewest = Math.min(...swarm.partial.map(([copies]) => copies));
  let more = 0;
  let all = 0;
  for (const [copies, length] of swarm.partial) {
    all += length;
    if (copies > fewest) more += length;
  }
  return { fewest: swarm.seeds + fewest, more: more / all };
}
