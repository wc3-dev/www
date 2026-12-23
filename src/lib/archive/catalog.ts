// The asset archive as scripts/archive.mjs wrote it, and the magnet links into its torrent.

import summary from "./summary.json";

/** The torrent and the totals. The resources themselves are fetched: see loadIndex. */
export const archive = summary;

/** What a resource shows. Each has one. */
export type Category = keyof typeof summary.categories;
export const categories = Object.keys(summary.categories) as Category[];

/** What a resource's files hold. Each has one or more. */
export const contents = summary.contents;

/** The folders of the torrent's first level, each a source the resources were gathered from. */
export const collections = Object.keys(summary.collections);

/** The label of a collection. */
export const sourceOf = (collection: string) => collection[0].toUpperCase() + collection.slice(1);

/**
 * Where the previews are served from, as <id>.webp. They are too many for the site's own files and live in an R2
 * bucket; VITE_ARCHIVE_THUMBS names another place, such as a local folder while developing.
 */
export const thumbs: string =
  import.meta.env.VITE_ARCHIVE_THUMBS ?? "https://assets.wc3.dev/archive/thumbs";

/** The work something is from: an anime, a game, a film. */
export interface Origin {
  name: string;
  /** What kind of work it is. */
  medium: string;
}

export interface Resource {
  /** Its row in the index, which is also where its files are in /archive/files. */
  position: number;
  id: string;
  title: string;
  /** Who made it, where that is known. */
  author?: string;
  tags: string[];
  /** All that it can be picked by: its category, work, style, settings, collection and tags, each once. */
  labels: string[];
  /** What its files hold, such as models and icons. */
  holds: string[];
  /** The work it is from, where it was recognized. */
  origin?: Origin;
  /** The look of its models, such as that of the game they were made for. */
  style?: string;
  /** The worlds it suits, such as Fantasy or Modern. */
  setting: string[];
  /** Its title, author and labels in lower case, for searching. */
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
  holds: number[],
  /** -1 where it is not known, as is the style. */
  origin: number,
  style: number,
  setting: number[],
  tags: number[],
  author?: string,
];

/** The rows give a name by its place in these lists. */
interface Index {
  origins: [name: string, medium: string][];
  styles: string[];
  settings: string[];
  tags: string[];
  rows: Row[];
}

/** What people type for the names that they shorten. */
export const short: Record<string, string> = {
  "Warcraft III": "wc3 warcraft 3",
  "World of Warcraft": "wow",
  "Heroes of the Storm & StarCraft II": "hots sc2",
  "Heroes of the Storm": "hots",
  StarCraft: "sc2",
  "League of Legends": "lol",
  "Dota 2": "dota2",
  "Fate series": "fgo",
  "JoJo's Bizarre Adventure": "jjba",
  "The King of Fighters": "kof",
  "Warhammer 40,000": "40k",
};

/** Every resource. While the site is built, SvelteKit's own fetch reads the index from its file. */
export async function loadIndex(get = fetch): Promise<Resource[]> {
  const response = await get("/archive/index.json");
  if (!response.ok) throw new Error(`index.json: ${response.status}`);
  const index: Index = await response.json();
  // A tag of the same name as a category, a work, a style or a setting is one label with it, whatever its case.
  const known = new Map<string, string>();
  const one = (name: string) => {
    const lower = name.toLowerCase();
    if (!known.has(lower)) known.set(lower, name);
    return known.get(lower) ?? name;
  };
  categories.forEach(one);
  const origins = index.origins.map(([name, medium]) => ({ name: one(name), medium: one(medium) }));
  const styles = index.styles.map(one);
  const settings = index.settings.map(one);
  const sources = collections.map((name) => one(sourceOf(name)));
  const tags = index.tags.map(one);
  // The rows are in the torrent's order, so each starts where the one before ended, past any unlisted files.
  const gaps = [...summary.gaps];
  let end = 0;
  return index.rows.map((row, i) => {
    const [id, title, collection, category, added, size, first, count, w, h, folder, ...rest] = row;
    const [held, from, look, worlds, tagged, author] = rest;
    while (gaps.length && gaps[0].first < first) end += gaps.shift()?.size ?? 0;
    const start = end;
    end += size;
    const labels = {
      category: categories[category],
      holds: held.map((n) => contents[n]),
      origin: from < 0 ? undefined : origins[from],
      style: look < 0 ? undefined : styles[look],
      setting: worlds.map((n) => settings[n]),
      tags: [...new Set(tagged.map((n) => tags[n]))],
    };
    const { origin, style } = labels;
    const all = [labels.category, origin?.name, origin?.medium, style, ...labels.setting];
    return {
      position: i,
      id,
      title,
      author,
      ...labels,
      labels: [...new Set([...all, sources[collection], ...labels.tags])].filter(
        (label) => label !== undefined,
      ),
      key: [
        title,
        author,
        labels.category,
        origin?.name,
        origin && short[origin.name],
        origin?.medium,
        style,
        style && short[style],
        ...labels.holds,
        ...labels.setting,
        ...labels.tags,
      ]
        .join("\n")
        .toLowerCase(),
      collection: collections[collection],
      added,
      size,
      first,
      start,
      count,
      thumb: w ? [w, h] : undefined,
      folder: folder || title,
    };
  });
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
