// Takes what WC3Vault knew of its uploads into scripts/archive-metadata.json, for archive.mjs to add to the lists:
//
//   node scripts/archive-metadata.mjs <WC3Vault-v2 folder> <archive folder>/vault
//
// Only each upload's name, authors, description, tags and date are taken. Links to the site's own pages, which are
// gone, are left out.
//
// An upload is matched to a folder of the archive by having a file in common and either the folder's id or its name.

import { createHash } from "node:crypto";
import { readdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const [site, vault] = process.argv.slice(2);
if (!site || !vault) {
  console.error(
    "usage: node scripts/archive-metadata.mjs <WC3Vault-v2 folder> <archive folder>/vault",
  );
  process.exit(1);
}
const uploads = join(site, "storage/uploads");
const data = join(site, "storage/data");

async function hashes(folder) {
  const found = [];
  for (const entry of await readdir(folder, { withFileTypes: true, recursive: true })) {
    if (!entry.isFile()) continue;
    const bytes = await readFile(join(entry.parentPath, entry.name));
    found.push(createHash("sha1").update(bytes).digest("hex"));
  }
  return found;
}

const entities = { amp: "&", lt: "<", gt: ">", quot: '"', "#39": "'" };
const clean = (text) =>
  (text ?? "")
    .replace(/&(amp|lt|gt|quot|#39);/g, (_, name) => entities[name])
    .replace(/\r\n?/g, "\n")
    .replace(/[\w.%+-]+@[\w-]+(\.[\w-]+)*\.[a-z]{2,}/gi, "[email removed]")
    .trim();

const link = (url) => (/^https?:\/\/[^\s/]+\.[^\s/]+/i.test(url ?? "") ? url : undefined);

function authors({ author, authorUrl, authors }) {
  const named = authors?.length ? authors : [{ name: author, url: authorUrl }];
  return named
    .map(({ name, url }) => ({
      name: clean(name),
      url: link(url) ?? (named.length === 1 ? link(authorUrl) : undefined),
    }))
    .filter(({ name }) => name && !/^unknown$/i.test(name));
}

const records = new Map();
for (const file of await readdir(data)) {
  if (!file.endsWith(".json")) continue;
  const record = JSON.parse(await readFile(join(data, file), "utf8"));
  records.set(record.id, record);
}

const holders = new Map();
for (const id of records.keys()) {
  for (const hash of await hashes(join(uploads, id)))
    holders.set(hash, (holders.get(hash) ?? new Set()).add(id));
}

const plain = (name) => name.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "");
const uuid = "[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}";
const metadata = {};
const unmatched = [];
for (const folder of (await readdir(vault)).sort()) {
  const ids = new Set(
    (await hashes(join(vault, folder))).flatMap((h) => [...(holders.get(h) ?? [])]),
  );
  const own = new RegExp(`(${uuid})\\]?$`).exec(folder)?.[1];
  const name = plain(folder.replace(new RegExp(` \\[${uuid}\\]$`), ""));
  const id = ids.has(own) ? own : [...ids].find((id) => plain(records.get(id).name) === name);
  if (!id) {
    unmatched.push(folder);
    continue;
  }
  const record = records.get(id);
  metadata[`vault/${folder}`] = {
    // Some uploads were named after a file from the recycle bin.
    title: /^\$R/.test(record.name) ? undefined : clean(record.name),
    authors: authors(record),
    description: clean(record.description) || undefined,
    tags: [...new Set(record.tags.map(clean).filter(Boolean))],
    added: record.uploadedAt.slice(0, 10),
  };
}

await writeFile(
  fileURLToPath(new URL("archive-metadata.json", import.meta.url)),
  `${JSON.stringify(metadata, null, 2)}\n`,
);
console.log(
  `${Object.keys(metadata).length} matched; not matched: ${unmatched.join(", ") || "none"}`,
);
