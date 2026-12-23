// Builds the asset archive from a folder of collections, each a folder of resources, each a folder of files:
//
//   static/archive/<name>.torrent      the torrent of every file, to seed and to link
//   static/archive/index.json          every resource, as the archive page lists it
//   static/archive/files/<n>.json      the files of the resources, 256 resources to a file
//   src/lib/archive/summary.json       the torrent and the totals, built into the page
//   .archive/thumbs/<id>.webp          one preview per resource, for the R2 bucket
//   .archive/thumbs.json               the list `wrangler r2 bulk put` takes
//
// Run with `npm run archive -- D:/wc3-archive`. The folder's name becomes the torrent's name, so seed it from its
// parent. Everything under static/ and src/ is committed, so a build never reads the folder. The previews are not:
// upload them with `npx wrangler r2 bulk put <bucket> -f .archive/thumbs.json --remote`.
//
// scripts/archive-metadata.json, written by archive-metadata.mjs, gives some resources their names, authors,
// descriptions, tags and dates. scripts/archive-labels.json sorts them: what each holds, what it shows, which work it is
// from, its style, its setting and more tags. Neither changes the torrent.
//
// A page links one resource by adding the indices of its files to the magnet link (BEP 53's `so`), which is why the
// lists and the torrent are written together: adding, removing or renaming a file changes the torrent, its info
// hash and every index after it.

import { execFile } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import { mkdir, open, readdir, readFile, rm, stat, writeFile } from "node:fs/promises";
import { basename, extname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import sharp from "sharp";

const run = promisify(execFile);

const root = resolve(process.argv[2] ?? "");
if (!process.argv[2] || !existsSync(root)) {
  console.error("usage: npm run archive -- <folder of collections>");
  process.exit(1);
}

const name = basename(root);
const pieceLength = 512 * 1024;
const trackers = [
  "udp://tracker.opentrackr.org:1337/announce",
  "udp://open.stealth.si:80/announce",
  "udp://tracker.torrent.eu.org:451/announce",
  "udp://exodus.desync.com:6969/announce",
  "udp://open.demonii.com:1337/announce",
];
const shard = 256;

const path = (relative) => fileURLToPath(new URL(`../${relative}`, import.meta.url));
const staticOut = path("static/archive/");
const filesOut = path("static/archive/files/");
const summaryOut = path("src/lib/archive/summary.json");
const work = path(".archive/");
const metadata = JSON.parse(await readFile(path("scripts/archive-metadata.json"), "utf8"));
const labels = JSON.parse(await readFile(path("scripts/archive-labels.json"), "utf8"));
const thumbsOut = join(work, "thumbs");
const cacheFile = join(work, "cache.json");

const images = new Set([".png", ".jpg", ".jpeg", ".webp", ".gif", ".bmp", ".tga"]);
const archives = new Set([".zip", ".rar", ".7z"]);
const uuid = "[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}";
const ext = (file) => extname(file).toLowerCase();

// Code unit order, the same on every machine, so that a rebuild of an unchanged folder gives the same torrent.
const byName = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
const sorted = async (dir) =>
  (await readdir(dir, { withFileTypes: true })).sort((a, b) => byName(a.name, b.name));

// ---- The folder ----

const collections = [];
const resources = [];
let index = 0;
for (const collection of await sorted(root)) {
  if (!collection.isDirectory()) throw new Error(`${collection.name}: a file outside a collection`);
  collections.push(collection.name);
  for (const folder of await sorted(join(root, collection.name))) {
    const dir = join(root, collection.name, folder.name);
    if (!folder.isDirectory()) {
      console.warn(`left out, not in a resource folder: ${collection.name}/${folder.name}`);
      continue;
    }
    const files = [];
    for (const entry of await sorted(dir)) {
      if (!entry.isFile())
        throw new Error(`${dir}/${entry.name}: a folder inside a resource folder`);
      const info = await stat(join(dir, entry.name));
      files.push({ name: entry.name, size: info.size, modified: info.mtimeMs, index: index++ });
    }
    if (files.length)
      resources.push({ collection: collection.name, folder: folder.name, dir, files });
  }
}

// ---- The torrent ----

function bencode(value) {
  if (Buffer.isBuffer(value)) return Buffer.concat([Buffer.from(`${value.length}:`), value]);
  if (typeof value === "string") return bencode(Buffer.from(value, "utf8"));
  if (typeof value === "number") return Buffer.from(`i${value}e`);
  if (Array.isArray(value))
    return Buffer.concat([Buffer.from("l"), ...value.map(bencode), Buffer.from("e")]);
  // A dictionary's keys go in the order of their bytes.
  const keys = Object.keys(value).sort((a, b) => Buffer.compare(Buffer.from(a), Buffer.from(b)));
  return Buffer.concat([
    Buffer.from("d"),
    ...keys.flatMap((key) => [bencode(key), bencode(value[key])]),
    Buffer.from("e"),
  ]);
}

// The files hashed end to end as one stream, cut into pieces.
async function hashPieces(paths) {
  const hashes = [];
  const piece = Buffer.alloc(pieceLength);
  let filled = 0;
  let done = 0;
  for (const path of paths) {
    const file = await open(path);
    try {
      for (;;) {
        const { bytesRead } = await file.read(piece, filled, pieceLength - filled);
        if (!bytesRead) break;
        filled += bytesRead;
        if (filled === pieceLength) {
          hashes.push(createHash("sha1").update(piece).digest());
          filled = 0;
        }
      }
    } finally {
      await file.close();
    }
    if (++done % 5000 === 0) console.log(`  ${done} of ${paths.length}`);
  }
  if (filled) hashes.push(createHash("sha1").update(piece.subarray(0, filled)).digest());
  return Buffer.concat(hashes);
}

const all = resources.flatMap((r) => r.files.map((f) => ({ ...f, resource: r })));
const size = all.reduce((sum, f) => sum + f.size, 0);
console.log(`hashing ${all.length} files, ${(size / 1024 ** 3).toFixed(1)} GB`);
const info = {
  files: all.map((f) => ({
    length: f.size,
    path: [f.resource.collection, f.resource.folder, f.name],
  })),
  name,
  "piece length": pieceLength,
  pieces: await hashPieces(all.map((f) => join(f.resource.dir, f.name))),
};
const infoHash = createHash("sha1").update(bencode(info)).digest("hex");
const torrent = bencode({
  announce: trackers[0],
  "announce-list": trackers.map((tracker) => [tracker]),
  comment: "https://wc3.dev/archive",
  "created by": "wc3.dev",
  // The newest file's date rather than today's, so that an unchanged folder gives the same file.
  "creation date": Math.floor(all.reduce((newest, f) => Math.max(newest, f.modified), 0) / 1000),
  info,
});
await mkdir(staticOut, { recursive: true });
for (const old of await readdir(staticOut)) {
  if (old.endsWith(".torrent")) await rm(join(staticOut, old));
}
await writeFile(join(staticOut, `${name}.torrent`), torrent);
console.log(`${name}.torrent: ${infoHash}, ${torrent.length} bytes`);

// ---- What each resource holds ----

// The names of the files inside an archive, or none where 7-Zip is missing or cannot read it.
async function list(archive) {
  for (const command of ["7z", "C:/Program Files/7-Zip/7z.exe"]) {
    try {
      const { stdout } = await run(
        command,
        ["l", "-slt", "-ba", "-sccUTF-8", "-p", "--", archive],
        {
          maxBuffer: 64 * 1024 * 1024,
          windowsHide: true,
        },
      );
      const names = [];
      for (const block of stdout.split(/\r?\n\r?\n/)) {
        const inside = /^Path = (.*)$/m.exec(block)?.[1];
        if (inside && !/^Attributes = D/m.test(block) && !/^Folder = \+/m.test(block)) {
          names.push(inside);
        }
      }
      return names;
    } catch (error) {
      if (error.code !== "ENOENT") return [];
    }
  }
  return [];
}

const isIcon = (file) => /^(dis)?(btn|pas|atc|att|upg|ssh|ssp)/i.test(basename(file));

function count(names) {
  const held = { models: 0, textures: 0, icons: 0, maps: 0, other: 0 };
  for (const file of names) {
    const kind = ext(file);
    if (kind === ".mdx" || kind === ".mdl") held.models++;
    else if (kind === ".blp" || kind === ".tga" || kind === ".dds")
      held[isIcon(file) ? "icons" : "textures"]++;
    else if (kind === ".w3x" || kind === ".w3m") held.maps++;
    // Icons also come as plain pictures, to be converted by whoever uses them.
    else if (images.has(kind)) held.icons += isIcon(file) ? 1 : 0;
    else held.other++;
  }
  return held;
}

const categories = [
  "Character",
  "Creature",
  "Mecha & robot",
  "Vehicle",
  "Building",
  "Arena & terrain",
  "Doodad",
  "Item & weapon",
  "Effect",
  "Icon & interface",
  "Other",
];
const contents = [
  "Model",
  "Portrait",
  "Skin",
  "Icons",
  "Textures",
  "Map",
  "Sound",
  "Source files",
  "Picture only",
  "Damaged archive",
];

// What a resource with no labels yet holds, as far as the names of its files tell.
function holds(held) {
  const found = [
    held.models && "Model",
    held.icons && "Icons",
    !held.models && held.textures && "Textures",
    held.maps && "Map",
  ].filter(Boolean);
  return found.length ? found : ["Picture only"];
}

function slug(text) {
  return text
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/'/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

// The first picture that sharp can read, as the resource's preview. A GIF gives its first frame.
async function thumbnail(resource, id) {
  for (const file of resource.files.filter((f) => images.has(ext(f.name)))) {
    try {
      const { width, height } = await sharp(join(resource.dir, file.name))
        .rotate()
        .resize(360, 360, { fit: "inside", withoutEnlargement: true })
        .webp({ quality: 70 })
        .toFile(join(thumbsOut, `${id}.webp`));
      return [width, height];
    } catch {}
  }
}

// A file a Discord export saved is named after the message it came with, whose id holds the time it was posted.
function posted(file) {
  const id = /^hub-(\d{17,20})-/.exec(file)?.[1];
  if (id) return Number((BigInt(id) >> 22n) + 1420070400000n);
}

const taken = new Set();
// The unlisted resources' first files and sizes, for the page to reckon where in the torrent the listed ones are.
const gaps = [];
function plan(resource) {
  const own = resource.files.filter((f) => !images.has(ext(f.name)));
  const named = !new RegExp(`^(${uuid}|\\$R.*)$`).test(resource.folder);
  // A folder with no name of its own and nothing but pictures has nothing to list. It stays in the torrent.
  if (!named && !own.length) {
    gaps.push({
      first: resource.files[0].index,
      size: resource.files.reduce((sum, f) => sum + f.size, 0),
    });
    return;
  }
  const suffix = new RegExp(` \\[(${uuid})\\]$`).exec(resource.folder);
  const main = own.toSorted((a, b) => b.size - a.size)[0];
  const title = named
    ? resource.folder.replace(new RegExp(` \\[${uuid}\\]$`), "")
    : basename(main.name, extname(main.name))
        .replace(new RegExp(`^${uuid}-`), "")
        .replace(/_/g, " ")
        .trim();

  let id = slug(title) || "resource";
  if (suffix) id += `-${suffix[1].slice(0, 8)}`;
  for (let n = 2, base = id; taken.has(id); n++) id = `${base}-${n}`;
  taken.add(id);
  return { resource, own, id, title };
}

// What reading the archives and drawing the preview gave the last time, kept while the files are the same.
await mkdir(thumbsOut, { recursive: true });
const cache = existsSync(cacheFile) ? JSON.parse(await readFile(cacheFile, "utf8")) : {};
const kept = {};

async function describe({ resource, own, id, title }) {
  const key = `${resource.collection}/${resource.folder}`;
  const signature = createHash("sha1")
    .update(resource.files.map((f) => `${f.name}:${f.size}:${f.modified}`).join("|"))
    .digest("hex");
  let known = cache[key];
  if (
    known?.signature !== signature ||
    known.id !== id ||
    (known.thumb && !existsSync(join(thumbsOut, `${id}.webp`)))
  ) {
    const inside = [];
    for (const file of own) {
      if (archives.has(ext(file.name))) inside.push(...(await list(join(resource.dir, file.name))));
      else inside.push(file.name);
    }
    const held = count(inside);
    // A resource of bitmaps alone is the bitmaps: a skin or an icon. Other pictures alone are only pictures.
    if (!own.length) {
      for (const file of resource.files) {
        if ([".bmp", ".tga"].includes(ext(file.name)))
          held[isIcon(file.name) ? "icons" : "textures"]++;
      }
    }
    known = {
      signature,
      id,
      held: Object.fromEntries(Object.entries(held).filter(([, n]) => n)),
      thumb: await thumbnail(resource, id),
    };
  }
  kept[key] = known;

  const about = metadata[key] ?? {};
  const label = labels.resources[key] ?? {};
  const name = about.title ?? title;
  const dates = resource.files.map((f) => posted(f.name)).filter(Boolean);
  const added = dates.length
    ? Math.min(...dates)
    : Math.max(...resource.files.map((f) => f.modified));
  return {
    id,
    title: name,
    collection: resource.collection,
    // The folder to look for in the torrent, where it is not the title.
    folder: resource.folder === name ? 0 : resource.folder,
    category: label.category ?? "Other",
    holds: label.holds ?? holds(known.held),
    origin: label.origin,
    style: label.style,
    setting: label.setting ?? [],
    added: about.added ?? new Date(added).toISOString().slice(0, 10),
    size: resource.files.reduce((sum, f) => sum + f.size, 0),
    first: resource.files[0].index,
    files: resource.files.map((f) => [f.name, f.size]),
    held: known.held,
    thumb: known.thumb,
    authors: about.authors?.length ? about.authors : undefined,
    description: about.description,
    tags: [...new Set([...(label.tags ?? []), ...(about.tags ?? [])])],
  };
}

// Ids are given in the folder's order. Reading the archives and drawing the previews then runs a few at a time.
const planned = resources.map(plan).filter(Boolean);
console.log(`describing ${planned.length} resources`);
const entries = new Array(planned.length);
let next = 0;
await Promise.all(
  Array.from({ length: 8 }, async () => {
    while (next < planned.length) {
      const at = next++;
      entries[at] = await describe(planned[at]);
      if ((at + 1) % 2000 === 0) console.log(`  ${at + 1} of ${planned.length}`);
    }
  }),
);
await writeFile(cacheFile, JSON.stringify(kept));

// The previews of resources that are gone go too, and the rest are listed for the upload.
const current = new Set(entries.filter((e) => e.thumb).map((e) => `${e.id}.webp`));
for (const file of await readdir(thumbsOut)) {
  if (!current.has(file)) await rm(join(thumbsOut, file));
}
await writeFile(
  join(work, "thumbs.json"),
  JSON.stringify(
    [...current].map((file) => ({ key: `archive/thumbs/${file}`, file: join(thumbsOut, file) })),
  ),
);

// ---- The lists ----

// Every name that the rows use, the most used first, so that a row can give a name by its place here.
function names(values) {
  const uses = new Map();
  for (const value of values) uses.set(value, (uses.get(value) ?? 0) + 1);
  return [...uses].sort(([a, n], [b, m]) => m - n || byName(a, b)).map(([value]) => value);
}
const origins = names(entries.flatMap((e) => e.origin ?? []));
const styles = names(entries.flatMap((e) => e.style ?? []));
const settings = names(entries.flatMap((e) => e.setting));
const tags = names(entries.flatMap((e) => e.tags));
for (const origin of origins) {
  if (!labels.origins[origin]) throw new Error(`${origin}: no kind of work in archive-labels.json`);
}
const places = (list) => new Map(list.map((name, i) => [name, i]));
const [originAt, styleAt, settingAt, tagAt] = [origins, styles, settings, tags].map(places);

// One row per resource, in the order of the page's columns. The page turns them back into objects.
await writeFile(
  join(staticOut, "index.json"),
  `${JSON.stringify({
    origins: origins.map((origin) => [origin, labels.origins[origin]]),
    styles,
    settings,
    tags,
    rows: entries.map((e) => [
      e.id,
      e.title,
      collections.indexOf(e.collection),
      categories.indexOf(e.category),
      e.added,
      e.size,
      e.first,
      e.files.length,
      e.thumb ? e.thumb[0] : 0,
      e.thumb ? e.thumb[1] : 0,
      e.folder,
      e.holds.map((name) => contents.indexOf(name)),
      originAt.get(e.origin) ?? -1,
      styleAt.get(e.style) ?? -1,
      e.setting.map((name) => settingAt.get(name)),
      e.tags.map((name) => tagAt.get(name)),
      ...(e.authors ? [e.authors.map(({ name }) => name).join(", ")] : []),
    ]),
  })}\n`,
);

await rm(filesOut, { recursive: true, force: true });
await mkdir(filesOut, { recursive: true });
for (let at = 0; at < entries.length; at += shard) {
  await writeFile(
    join(filesOut, `${at / shard}.json`),
    `${JSON.stringify(
      entries
        .slice(at, at + shard)
        .map(({ files, held, authors, description }) => ({ files, held, authors, description })),
    )}\n`,
  );
}

const tally = (key, names) =>
  Object.fromEntries(names.map((value) => [value, entries.filter((e) => e[key] === value).length]));
await mkdir(path("src/lib/archive/"), { recursive: true });
await writeFile(
  summaryOut,
  `${JSON.stringify(
    {
      name,
      infoHash,
      trackers,
      files: all.length,
      size,
      pieceLength,
      resources: entries.length,
      gaps,
      shard,
      // The index names a resource's collection, its category and what it holds by their places in these.
      collections: tally("collection", collections),
      categories: tally("category", categories),
      contents,
    },
    null,
    2,
  )}\n`,
);
console.log(
  `${entries.length} resources listed, ${gaps.length} left unlisted, ${current.size} previews in ${thumbsOut}`,
);
