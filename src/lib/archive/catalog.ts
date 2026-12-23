// The asset archive as scripts/archive.mjs wrote it, and the magnet links into its torrent.

import summary from "./summary.json";

/** The torrent and the totals. The resources themselves are fetched: see loadIndex. */
export const archive = summary;

export const categories = ["Model", "Texture", "Icon", "Map", "Other"] as const;
export type Category = (typeof categories)[number];

/** The folders of the torrent's first level, each a source the resources were gathered from. */
export const collections = Object.keys(summary.collections);

/**
 * Where the previews are served from, as <id>.webp. They are too many for the site's own files and live in an R2
 * bucket; VITE_ARCHIVE_THUMBS names another place, such as a local folder while developing.
 */
export const thumbs: string =
  import.meta.env.VITE_ARCHIVE_THUMBS ?? "https://assets.wc3.dev/archive/thumbs";

export interface Resource {
  /** Its row in the index, which is also where its files are in /archive/files. */
  position: number;
  id: string;
  title: string;
  /** Who made it, where that is known. */
  author?: string;
  tags: string[];
  /** The title, the author and the tags in lower case, for searching. */
  key: string;
  collection: string;
  category: Category;
  /** The day it was posted or, where that is not known, the date of its newest file, as YYYY-MM-DD. */
  added: string;
  size: number;
  /** The index in the torrent of its first file. The rest follow it. */
  first: number;
  /** Where in the torrent its first file starts, in bytes. */
  start: number;
  /** How many files it has. */
  count: number;
  /** The size of its preview, if it has one. */
  thumb?: [width: number, height: number];
  /** Its folder in its collection. */
  folder: string;
}

export interface Details {
  /** Each file's name and size. */
  files: [name: string, size: number][];
  /** What its files and archives hold, counted by kind. */
  held: Partial<Record<"models" | "textures" | "icons" | "maps" | "other", number>>;
  /** Who made it, with a link to them where there is one. */
  authors?: { name: string; url?: string }[];
  /** What it was posted with, as plain text. */
  description?: string;
}

type Row = [
  id: string,
  title: string,
  collection: number,
  category: number,
  added: string,
  size: number,
  first: number,
  count: number,
  thumbWidth: number,
  thumbHeight: number,
  folder: string | 0,
  author?: string | 0,
  tags?: string[],
];

/** Every resource. While the site is built, SvelteKit's own fetch reads the index from its file. */
export async function loadIndex(get = fetch): Promise<Resource[]> {
  const response = await get("/archive/index.json");
  if (!response.ok) throw new Error(`index.json: ${response.status}`);
  const rows: Row[] = await response.json();
  // The rows are in the torrent's order, so each starts where the one before ended, past any unlisted files.
  const gaps = [...summary.gaps];
  let end = 0;
  return rows.map(
    (
      [id, title, collection, category, added, size, first, count, w, h, folder, author, tags = []],
      i,
    ) => {
      while (gaps.length && gaps[0].first < first) end += gaps.shift()?.size ?? 0;
      const start = end;
      end += size;
      return {
        position: i,
        id,
        title,
        author: author || undefined,
        tags,
        key: [title, author || "", ...tags].join("\n").toLowerCase(),
        collection: collections[collection],
        category: categories[category],
        added,
        size,
        first,
        start,
        count,
        thumb: w ? [w, h] : undefined,
        folder: folder || title,
      };
    },
  );
}

/** Puts the newest first. Those of one day keep their order. */
export const byNewest = (a: Resource, b: Resource) =>
  a.added < b.added ? 1 : a.added > b.added ? -1 : 0;

const shards = new Map<number, Promise<Details[]>>();

/** The files of a resource, fetched with those of its neighbours in the index. */
export async function loadDetails(resource: Resource): Promise<Details> {
  const n = Math.floor(resource.position / summary.shard);
  let shard = shards.get(n);
  if (!shard) {
    shard = fetch(`/archive/files/${n}.json`).then((response) => {
      if (!response.ok) throw new Error(`files/${n}.json: ${response.status}`);
      return response.json();
    });
    shards.set(n, shard);
    shard.catch(() => shards.delete(n));
  }
  return (await shard)[resource.position % summary.shard];
}

const base =
  `magnet:?xt=urn:btih:${summary.infoHash}&dn=${encodeURIComponent(summary.name)}` +
  summary.trackers.map((tracker) => `&tr=${encodeURIComponent(tracker)}`).join("");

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
  return `${(bytes / 1024 ** 3).toFixed(1)} GB`;
}
