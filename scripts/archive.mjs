// Builds the resource archive from a folder of resources, one folder per resource:
//
//   static/archive/wc3-vault.torrent   the torrent of every file, to seed and to link
//   static/archive/thumbs/<id>.webp    one preview per resource
//   src/lib/archive/catalog.json       what the archive page lists, with each file's index in the torrent
//
// Run with `npm run archive -- D:/wc3-vault`. The folder's name becomes the torrent's name, so seed it from its
// parent. The results are committed, so a build never reads the folder. A page links one resource by adding the
// indices of its files to the magnet link (BEP 53's `so`), which is why the catalog and the torrent are written
// together: adding, removing or renaming a file changes the torrent, its info hash and every index.

import { execFile } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import { mkdir, open, readdir, rm, stat, writeFile } from "node:fs/promises";
import { basename, extname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import sharp from "sharp";

const run = promisify(execFile);

const root = resolve(process.argv[2] ?? "");
if (!process.argv[2] || !existsSync(root)) {
  console.error("usage: npm run archive -- <folder of resources>");
  process.exit(1);
}

const name = basename(root);
const pieceLength = 256 * 1024;
const trackers = [
  "udp://tracker.opentrackr.org:1337/announce",
  "udp://open.stealth.si:80/announce",
  "udp://tracker.torrent.eu.org:451/announce",
  "udp://exodus.desync.com:6969/announce",
  "udp://open.demonii.com:1337/announce",
];

const staticOut = fileURLToPath(new URL("../static/archive/", import.meta.url));
const thumbsOut = join(staticOut, "thumbs");
const catalogOut = fileURLToPath(new URL("../src/lib/archive/catalog.json", import.meta.url));

const images = new Set([".png", ".jpg", ".jpeg", ".webp", ".gif", ".bmp"]);
const archives = new Set([".zip", ".rar", ".7z"]);
const uuid = "[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}";

// Code unit order, the same on every machine, so that a rebuild of an unchanged folder gives the same torrent.
const byName = (a, b) => (a < b ? -1 : a > b ? 1 : 0);

// ---- The folder ----

const resources = [];
let index = 0;
for (const folder of (await readdir(root, { withFileTypes: true }))
  .map((e) => e.name)
  .sort(byName)) {
  const dir = join(root, folder);
  if (!(await stat(dir)).isDirectory())
    throw new Error(`${folder}: a file outside a resource folder`);
  const files = [];
  for (const entry of (await readdir(dir, { withFileTypes: true })).sort((a, b) =>
    byName(a.name, b.name),
  )) {
    if (!entry.isFile())
      throw new Error(`${folder}/${entry.name}: a folder inside a resource folder`);
    const info = await stat(join(dir, entry.name));
    files.push({ name: entry.name, size: info.size, modified: info.mtime, index: index++ });
  }
  if (files.length) resources.push({ folder, files });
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
  }
  if (filled) hashes.push(createHash("sha1").update(piece.subarray(0, filled)).digest());
  return Buffer.concat(hashes);
}

const all = resources.flatMap((r) => r.files.map((f) => ({ ...f, folder: r.folder })));
const newest = Math.max(...all.map((f) => f.modified.getTime()));
console.log(`hashing ${all.length} files`);
const info = {
  files: all.map((f) => ({ length: f.size, path: [f.folder, f.name] })),
  name,
  "piece length": pieceLength,
  pieces: await hashPieces(all.map((f) => join(root, f.folder, f.name))),
};
const infoHash = createHash("sha1").update(bencode(info)).digest("hex");
const torrent = bencode({
  announce: trackers[0],
  "announce-list": trackers.map((tracker) => [tracker]),
  comment: "https://wc3.dev/archive",
  "created by": "wc3.dev",
  // The newest file's date rather than today's, so that an unchanged folder gives the same file.
  "creation date": Math.floor(newest / 1000),
  info,
});
await mkdir(staticOut, { recursive: true });
await writeFile(join(staticOut, `${name}.torrent`), torrent);
console.log(`${name}.torrent: ${infoHash}, ${torrent.length} bytes`);

// ---- What each resource holds ----

// The names of the files inside an archive, or none where 7-Zip is missing or cannot read it.
async function list(path) {
  for (const command of ["7z", "C:/Program Files/7-Zip/7z.exe"]) {
    try {
      const { stdout } = await run(command, ["l", "-slt", "-ba", "-sccUTF-8", "-p", "--", path], {
        maxBuffer: 64 * 1024 * 1024,
        windowsHide: true,
      });
      const names = [];
      for (const block of stdout.split(/\r?\n\r?\n/)) {
        const path = /^Path = (.*)$/m.exec(block)?.[1];
        if (path && !/^Attributes = D/m.test(block) && !/^Folder = \+/m.test(block))
          names.push(path);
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
    const ext = extname(file).toLowerCase();
    if (ext === ".mdx" || ext === ".mdl") held.models++;
    else if (ext === ".blp" || ext === ".tga" || ext === ".dds")
      held[isIcon(file) ? "icons" : "textures"]++;
    else if (ext === ".w3x" || ext === ".w3m") held.maps++;
    // Icons also come as plain pictures, to be converted by whoever uses them.
    else if (images.has(ext)) held.icons += isIcon(file) ? 1 : 0;
    else held.other++;
  }
  return held;
}

function category(held, title) {
  if (held.models) return "Model";
  if (held.icons && held.icons >= held.textures) return "Icon";
  if (/\bicons?\b|^(dis)?btn/i.test(title)) return "Icon";
  if (held.textures) return "Texture";
  if (held.maps) return "Map";
  return "Other";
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

await rm(thumbsOut, { recursive: true, force: true });
await mkdir(thumbsOut, { recursive: true });

// The first picture that sharp can read, as the resource's preview. A GIF gives its first frame.
async function thumbnail(resource, id) {
  for (const file of resource.files.filter((f) => images.has(extname(f.name).toLowerCase()))) {
    try {
      const { width, height } = await sharp(join(root, resource.folder, file.name))
        .rotate()
        .resize(400, 400, { fit: "inside", withoutEnlargement: true })
        .webp({ quality: 72 })
        .toFile(join(thumbsOut, `${id}.webp`));
      return [width, height];
    } catch {}
  }
}

const taken = new Set();
let hidden = 0;
function plan(resource) {
  const own = resource.files.filter((f) => !images.has(extname(f.name).toLowerCase()));
  const named = !new RegExp(`^(${uuid}|\\$R.*)$`).test(resource.folder);
  // A folder with no name of its own and nothing but pictures has nothing to list. It stays in the torrent.
  if (!named && !own.length) {
    hidden++;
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

async function describe({ resource, own, id, title }) {
  const inside = [];
  for (const file of own) {
    if (archives.has(extname(file.name).toLowerCase())) {
      inside.push(...(await list(join(root, resource.folder, file.name))));
    } else inside.push(file.name);
  }
  // A resource of pictures alone is the pictures: a skin or an icon kept as a bitmap.
  const held = count(inside);
  if (!own.length) {
    for (const file of resource.files) held[isIcon(file.name) ? "icons" : "textures"]++;
  }

  return {
    id,
    title,
    // The folder to look for in the torrent, where it is not the title.
    folder: resource.folder === title ? undefined : resource.folder,
    category: category(held, title),
    added: new Date(Math.max(...resource.files.map((f) => f.modified.getTime())))
      .toISOString()
      .slice(0, 10),
    size: resource.files.reduce((sum, f) => sum + f.size, 0),
    first: resource.files[0].index,
    files: resource.files.map((f) => [f.name, f.size]),
    held: Object.fromEntries(Object.entries(held).filter(([, n]) => n)),
    thumb: await thumbnail(resource, id),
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
    }
  }),
);

await mkdir(fileURLToPath(new URL("../src/lib/archive/", import.meta.url)), { recursive: true });
await writeFile(
  catalogOut,
  `${JSON.stringify({
    name,
    infoHash,
    trackers,
    files: all.length,
    size: all.reduce((sum, f) => sum + f.size, 0),
    resources: entries,
  })}\n`,
);
console.log(`${entries.length} resources listed, ${hidden} left unlisted`);
