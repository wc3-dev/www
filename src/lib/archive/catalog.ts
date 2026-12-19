// The resource archive as scripts/archive.mjs wrote it, and the magnet links into its torrent.

import data from "./catalog.json";

export type Category = "Model" | "Texture" | "Icon" | "Map" | "Other";

export interface Resource {
  id: string;
  title: string;
  /** The resource's folder in the torrent, where it is not the title. */
  folder?: string;
  category: Category;
  /** The date of its newest file, as YYYY-MM-DD. */
  added: string;
  size: number;
  /** The index in the torrent of its first file. The rest follow it. */
  first: number;
  /** Each file's name and size. */
  files: [name: string, size: number][];
  /** What its files and archives hold, counted by kind. */
  held: Partial<Record<"models" | "textures" | "icons" | "maps" | "other", number>>;
  /** The size of its preview at /archive/thumbs/<id>.webp, if it has one. */
  thumb?: [width: number, height: number];
}

export interface Catalog {
  name: string;
  infoHash: string;
  trackers: string[];
  files: number;
  size: number;
  resources: Resource[];
}

export const catalog = data as unknown as Catalog;

const base =
  `magnet:?xt=urn:btih:${catalog.infoHash}&dn=${encodeURIComponent(catalog.name)}` +
  catalog.trackers.map((tracker) => `&tr=${encodeURIComponent(tracker)}`).join("");

/**
 * A magnet link to the archive's torrent. Given a range of file indices, it asks the client to select only those
 * (BEP 53's `so`), so that one torrent serves every resource.
 */
export function magnet(first?: number, count = 1): string {
  if (first === undefined) return base;
  return `${base}&so=${count > 1 ? `${first}-${first + count - 1}` : first}`;
}

export function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 ** 2) return `${Math.round(bytes / 1024)} KB`;
  if (bytes < 1024 ** 3) return `${(bytes / 1024 ** 2).toFixed(1)} MB`;
  return `${(bytes / 1024 ** 3).toFixed(2)} GB`;
}
