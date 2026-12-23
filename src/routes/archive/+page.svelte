<!--
  The asset archive: every resource of every collection, each downloaded from the one torrent by a magnet link that
  selects only its files. The lists and the torrent are written by scripts/archive.mjs. Everything a resource is
  labelled with is a tag to pick: its category, the work it is from, its style, its setting and more.
-->
<script lang="ts">
import { onMount, tick } from "svelte";
import { SvelteSet } from "svelte/reactivity";
import {
  archive,
  byNewest,
  type Details,
  formatSize,
  loadDetails,
  loadIndex,
  magnet,
  type Resource,
  short,
  thumbs,
} from "#lib/archive/catalog.ts";
import { previews } from "#lib/archive/previews.ts";
import Shell from "#lib/archive/Shell.svelte";
import { countSeeds, health, healthNames, loadSwarm, type Swarm } from "#lib/archive/swarm.ts";
import Drawer from "#lib/finder/Drawer.svelte";
import Filters from "#lib/finder/Filters.svelte";
import Button from "#lib/ui/Button.svelte";

const pageSize = 60;
const sorts = { added: "Newest", name: "Name", size: "Largest", seeds: "Most seeds" };
const total = archive.resources.toLocaleString("en");

// The types to choose from, by what a resource holds. One that holds several has each of them.
const types = [
  ["Model", "Model"],
  ["Skin", "Skin"],
  ["Textures", "Texture"],
  ["Icons", "Icon"],
];
function typesOf({ holds }: Resource): string[] {
  const held = types.filter(([content]) => holds.includes(content)).map(([, type]) => type);
  return held.length ? held : ["Other"];
}

// The most used tags that say little of what a resource shows. They can still be searched for.
const dull = new Set(
  "fully animated,not animated,pack,unit,hero,creep,wc3c,a.r.,eow,grendel".split(","),
);

// The index is some megabytes, so it is fetched once the page is up rather than built into it. It is kept in the
// order of the titles, which the other orders fall back on.
let resources = $state.raw<Resource[]>();
let failed = $state(false);

// The torrent's swarm, asked for apart from the index: a new check of the peers can take some seconds.
let swarm = $state.raw<Swarm>();

let query = $state("");
let type = $state("");
/** The tags picked. A resource has all of them. */
let picked = $state<string[]>([]);
let sort = $state("added");
let shown = $state(pageSize);

let open = $state.raw<Resource>();
let details = $state.raw<Details>();
let drawer = $state<Drawer>();
// The previews that did not load, shown as resources without one.
const broken = new SvelteSet<string>();
const preview = previews(broken);

let seeds = $derived(resources && swarm && countSeeds(resources, swarm));

// Everything but the type, so that each type can say how many resources it would leave.
let matching = $derived.by(() => {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  return (resources ?? []).filter(
    ({ key, labels }) =>
      picked.every((tag) => labels.includes(tag)) && words.every((word) => key.includes(word)),
  );
});
let ofType = $derived(
  type ? matching.filter((resource) => typesOf(resource).includes(type)) : matching,
);

let found = $derived.by(() => {
  const matches = [...ofType];
  if (sort === "added") matches.sort(byNewest);
  if (sort === "size") matches.sort((a, b) => b.size - a.size);
  if (sort === "seeds" && seeds) {
    const counts = seeds;
    matches.sort((a, b) => counts[b.position] - counts[a.position]);
  }
  return matches;
});

let typeChoices = $derived.by(() => {
  const counts = new Map<string, number>();
  for (const resource of matching)
    for (const name of typesOf(resource)) counts.set(name, (counts.get(name) ?? 0) + 1);
  const all = { value: "", text: "All", n: resources ? matching.length : archive.resources };
  const names = [...types.map(([, name]) => name), "Other"];
  return [
    all,
    ...names.map((name) => ({
      value: name,
      text: name,
      n: resources && (counts.get(name) ?? 0),
    })),
  ];
});

let sortChoices = $derived(
  Object.entries(sorts).map(([value, text]) => ({
    value,
    text,
    disabled: value === "seeds" && !seeds,
  })),
);

// What each label is, but for the plain tags. One that is several things is the first of them.
let kinds = $derived.by(() => {
  const known = new Map<string, string>();
  const add = (label: string | undefined, kind: string) => {
    if (label && !known.has(label)) known.set(label, kind);
  };
  const all = resources ?? [];
  for (const { category } of all) add(category, "Category");
  for (const { origin } of all) add(origin?.name, origin?.medium ?? "");
  for (const { origin } of all) add(origin?.medium, "Kind of work");
  for (const { style } of all) add(style, "Style");
  for (const { setting } of all) for (const one of setting) add(one, "Setting");
  for (const { collection } of all) add(sourceOf(collection), "Collection");
  return known;
});

let tags = $derived.by(() => {
  const counts = new Map(picked.map((tag) => [tag, 0]));
  for (const { labels } of ofType)
    for (const label of labels) counts.set(label, (counts.get(label) ?? 0) + 1);
  return [...counts]
    .sort(([a, n], [b, m]) => m - n || (a < b ? -1 : 1))
    .map(([value, n]) => ({
      value,
      text: value,
      n,
      kind: kinds.get(value),
      also: short[value],
      // One that every result has would leave them all.
      aside: n === ofType.length || dull.has(value) || kinds.get(value) === "Collection",
    }));
});

// Each tag keeps the first picture it is given: that of its newest model which is not another tag's already.
const pictures = new Map<string, Resource | undefined>();
let newest = $derived([...(resources ?? [])].sort(byNewest));
function pictured(tag: string): Resource | undefined {
  if (!pictures.has(tag)) {
    const used = new Set(pictures.values());
    let picture: Resource | undefined;
    for (const resource of newest) {
      if (!resource.thumb || !resource.labels.includes(tag)) continue;
      picture ??= resource;
      if (!resource.holds.includes("Model") || used.has(resource)) continue;
      picture = resource;
      break;
    }
    pictures.set(tag, picture);
  }
  return pictures.get(tag);
}

function clear() {
  query = "";
  type = "";
  picked = [];
}

// Every resource with one label of the open one.
function only(label: string) {
  clear();
  picked = [label];
  drawer?.close();
  scrollTo(0, 0);
}

// A changed search starts from the first page again.
$effect(() => {
  void [query, type, picked, sort];
  shown = pageSize;
});

const sourceOf = (collection: string) => collection[0].toUpperCase() + collection.slice(1);

function inside(held: Details["held"]): string {
  const names = {
    models: "model",
    textures: "texture",
    icons: "icon",
    maps: "map",
    other: "other file",
  };
  return Object.entries(held)
    .map(([kind, n]) => `${n} ${names[kind as keyof typeof names]}${n === 1 ? "" : "s"}`)
    .join(", ");
}

const plural = (n: number, noun: string) =>
  `${n.toLocaleString("en")} ${noun}${n === 1 ? "" : "s"}`;

function date(day: string): string {
  return new Date(`${day}T00:00:00Z`).toLocaleDateString("en", {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}

async function show(resource: Resource) {
  open = resource;
  details = undefined;
  loadDetails(resource).then(
    (loaded) => {
      if (open === resource) details = loaded;
    },
    () => {},
  );
  await tick();
  drawer?.show();
  history.replaceState(history.state, "", `#${resource.id}`);
}

function closed() {
  open = undefined;
  history.replaceState(history.state, "", location.pathname + location.search);
}

onMount(async () => {
  try {
    const collator = new Intl.Collator("en", { sensitivity: "base", numeric: true });
    const loaded = await loadIndex();
    resources = loaded.sort((a, b) => collator.compare(a.title, b.title));
  } catch {
    failed = true;
    return;
  }
  follow();
});

// Without an answer the page is the same but for the seeds.
onMount(() => {
  loadSwarm().then(
    (loaded) => {
      swarm = loaded;
    },
    () => {},
  );
});

// Shows the next page of results once the end of the list is near. The button it is put on still works by hand.
function nearEnd(node: HTMLElement) {
  const observer = new IntersectionObserver(
    (entries) => {
      if (entries.some((entry) => entry.isIntersecting)) shown += pageSize;
    },
    { rootMargin: "0px 0px 800px" },
  );
  observer.observe(node);
  return () => observer.disconnect();
}

// A link to /archive#<id> opens that resource.
function follow() {
  const linked = resources?.find((resource) => resource.id === location.hash.slice(1));
  if (linked && linked !== open) show(linked);
}
</script>
<svelte:window onhashchange={follow} />

{#snippet label(name: string)}
  <button class="label" type="button" title="Show all of these" onclick={() => only(name)}
    >{name}</button
  >
{/snippet}

<svelte:head>
  <title>Asset Archive · wc3.dev</title>
  <link rel="icon" type="image/svg+xml" href="/wc3-dev.svg" />
  <meta
    name="description"
    content="An archive of {total} Warcraft III models, textures and icons, shared over BitTorrent."
  />
</svelte:head>

<Shell current="archive">
  <main>
    <h1 class="sr-only">Asset Archive</h1>
    <Filters
      placeholder="Search by name, work, author or tag"
      label="Search the Asset Archive"
      bind:query
      choicesLabel="Type"
      choices={typeChoices}
      bind:choice={type}
      sorts={sortChoices}
      bind:sort
      noun="tag"
      {tags}
      bind:picked
    >
      {#snippet end()}
        <details>
          <summary>How to download</summary>
          <div>
            <p>
              The whole archive is one torrent. A download opens a magnet link in your torrent
              client with only that resource's files selected.
            </p>
            <p>
              The selection needs a client that reads it from the magnet link, such as
              <a href="https://www.qbittorrent.org/">qBittorrent</a> 5.3 or later. Other clients
              offer the whole archive: untick everything but the resource's folder.
            </p>
          </div>
        </details>
      {/snippet}
      {#snippet picture({ value })}
        {@const resource = pictured(value)}
        <span class="picture small">
          {#if resource && !broken.has(resource.id)}
            <img alt="" decoding="async" {@attach preview(resource.id)} />
          {/if}
        </span>
      {/snippet}
    </Filters>
    <p class="sr-only" role="status">{resources ? plural(found.length, "resource") : ""}</p>

    <ul class="grid">
      {#each found.slice(0, shown) as resource (resource.id)}
        <li>
          <button class="card" type="button" onclick={() => show(resource)}>
            <span class="picture">
              {#if resource.thumb && !broken.has(resource.id)}
                <img alt="" decoding="async" {@attach preview(resource.id)} />
              {:else}
                No preview
              {/if}
            </span>
            <strong>{resource.title}</strong>
            {#if resource.author}<span class="author">{resource.author}</span>{/if}
            <span class="meta">
              {typesOf(resource)[0]}, {formatSize(resource.size)}
              {#if seeds}
                {@const n = seeds[resource.position]}
                <span class={health(n)}>{plural(n, "seed")}</span>
              {/if}
            </span>
          </button>
        </li>
      {/each}
    </ul>

    {#if found.length > shown}
      <!-- Made anew for each page, so that it is noticed again if it is still in view after the page is added. -->
      {#key shown}
        <p class="more" {@attach nearEnd}>
          <Button onclick={() => (shown += pageSize)}>Show More</Button>
        </p>
      {/key}
    {:else if failed}
      <p class="more">The list of resources did not load. Reload the page to try again.</p>
    {:else if !resources}
      <p class="more">Loading the list of resources</p>
    {:else if !found.length}
      <p class="more">No resource matches that search.</p>
      <p class="more"><Button onclick={clear}>Show All</Button></p>
    {/if}
  </main>

  <Drawer title={open?.title} onclose={closed} bind:this={drawer}>
    {#if open}
      {#if open.thumb && !broken.has(open.id)}
        <img
          class="preview"
          src="{thumbs}/{open.id}.webp"
          width={open.thumb[0]}
          height={open.thumb[1]}
          alt="Preview of {open.title}"
        />
      {/if}

      <dl>
        {#if open.author}
          <div>
            <dt>{(details?.authors?.length ?? 1) > 1 ? "Authors" : "Author"}</dt>
            <dd>
              {#each details?.authors ?? [{ name: open.author }] as { name, url }, i}
                {i ? ", " : ""}{#if url}<a href={url} rel="noopener noreferrer">{name}</a>{:else}{name}{/if}
              {/each}
            </dd>
          </div>
        {/if}
        <div><dt>Category</dt><dd>{@render label(open.category)}</dd></div>
        {#if open.origin}
          <div><dt>From</dt><dd>{@render label(open.origin.name)}</dd></div>
        {/if}
        {#if open.style}
          <div><dt>Style</dt><dd>{@render label(open.style)}</dd></div>
        {/if}
        {#if open.setting.length}
          <div>
            <dt>Setting</dt>
            <dd>
              {#each open.setting as setting, i (setting)}
                {i ? ", " : ""}{@render label(setting)}
              {/each}
            </dd>
          </div>
        {/if}
        <div><dt>Contains</dt><dd>{open.holds.join(", ")}</dd></div>
        <div><dt>Size</dt><dd>{formatSize(open.size)}</dd></div>
        <div><dt>Added</dt><dd>{date(open.added)}</dd></div>
        <div><dt>Collection</dt><dd>{@render label(sourceOf(open.collection))}</dd></div>
        {#if seeds}
          {@const n = seeds[open.position]}
          <div>
            <dt>Seeds</dt>
            <dd class={health(n)}>{n.toLocaleString("en")} · {healthNames[health(n)][0]}</dd>
          </div>
        {/if}
        {#if details && inside(details.held)}
          <div class="wide"><dt>Files</dt><dd>{inside(details.held)}</dd></div>
        {/if}
        {#if open.tags.length}
          <div class="wide">
            <dt>Tags</dt>
            <dd class="tags">
              {#each open.tags as tag}
                <button type="button" onclick={() => only(tag)}>{tag}</button>
              {/each}
            </dd>
          </div>
        {/if}
        <div class="wide">
          <dt>In the torrent</dt>
          <dd><code>{archive.name}/{open.collection}/{open.folder}</code></dd>
        </div>
      </dl>

      <Button href={magnet(open.first, open.count)} autofocus>
        Download {open.count === 1 ? "File" : `${open.count} Files`}
      </Button>

      {#if details?.description}
        <p class="description">{details.description}</p>
      {/if}

      {#if details}
        <table>
          <caption class="sr-only">Files</caption>
          <thead>
            <tr>
              <th scope="col">File</th>
              <th scope="col" class="number">Size</th>
              <th scope="col"><span class="sr-only">Download</span></th>
            </tr>
          </thead>
          <tbody>
            {#each details.files as [name, size], i}
              <tr>
                <td class="name">{name}</td>
                <td class="number">{formatSize(size)}</td>
                <td class="number">
                  <a href={magnet(open.first + i)} aria-label="Download {name} alone">Only this</a>
                </td>
              </tr>
            {/each}
          </tbody>
        </table>
      {/if}
    {/if}
  </Drawer>
</Shell>

<style>
  main {
    flex: 1;
    box-sizing: border-box;
    width: min(100%, 85rem);
    margin: 0 auto;
    padding: 0.6rem 1.5rem 3rem;
  }

  a {
    color: var(--gold);
  }

  .small {
    width: 1.8rem;
    border-radius: 0.4rem;
  }

  details {
    position: relative;
    margin-left: 0.6rem;
    white-space: nowrap;
    color: var(--muted);
    font-size: 0.95rem;
  }

  details p {
    margin: 0;
  }

  summary {
    cursor: pointer;
  }

  summary:hover {
    color: var(--text);
  }

  details div {
    position: absolute;
    right: 0;
    z-index: 4;
    display: grid;
    gap: 0.6rem;
    box-sizing: border-box;
    width: min(24rem, 100vw - 2rem);
    margin-top: 0.6rem;
    white-space: normal;
    padding: 1rem;
    border: 1px solid var(--line);
    border-radius: 0.75rem;
    background: var(--surface);
    box-shadow: 0 0.75rem 2rem #0008;
  }

  .healthy {
    color: var(--green);
  }

  .vulnerable {
    color: var(--gold);
  }

  .critical {
    color: var(--orange);
  }

  .seedless {
    color: var(--red);
  }

  .grid {
    margin: 0;
    padding: 0;
    list-style: none;
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(9.5rem, 1fr));
    gap: 1.2rem 0.85rem;
  }

  .card {
    display: block;
    width: 100%;
    padding: 0;
    border: 0;
    background: none;
    color: var(--text);
    font: inherit;
    line-height: 1.3;
    text-align: left;
    cursor: pointer;
  }

  .picture {
    position: relative;
    isolation: isolate;
    display: grid;
    place-content: center;
    aspect-ratio: 1;
    overflow: hidden;
    border-radius: 0.55rem;
    background: #2a201b;
    color: var(--muted);
    font-size: 0.85rem;
  }

  .picture img {
    position: absolute;
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: 50% 25%;
    opacity: 0;
    transition:
      opacity 0.25s,
      scale 0.25s;
  }

  .picture img:global(.in) {
    opacity: 1;
  }

  /* Most previews have a grey background. This warms it to the glow, until the card is pointed at. */
  .picture:has(img)::before {
    content: "";
    position: absolute;
    inset: 0;
    z-index: 1;
    background: #d8b9a6;
    mix-blend-mode: multiply;
  }

  .picture::after {
    content: "";
    position: absolute;
    inset: 0;
    z-index: 2;
    border-radius: inherit;
    box-shadow: inset 0 0 0 1px #ffffff1f;
  }

  button:is(:hover, :focus-visible) .picture::before {
    opacity: 0;
  }

  .card:is(:hover, :focus-visible) .picture::after {
    box-shadow: inset 0 0 0 2px var(--gold);
  }

  .card:is(:hover, :focus-visible) img {
    scale: 1.05;
  }

  .card strong {
    display: -webkit-box;
    margin-top: 0.45rem;
    overflow: hidden;
    overflow-wrap: anywhere;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 2;
    line-clamp: 2;
    font-weight: 600;
  }

  .author {
    display: block;
    overflow: hidden;
    color: var(--muted);
    font-size: 0.875rem;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .meta {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    gap: 0 0.5rem;
    color: var(--muted);
    font-size: 0.875rem;
  }

  .more {
    margin: 0;
    padding: 2.5rem 0;
    color: var(--muted);
    text-align: center;
  }

  .more + .more {
    padding-top: 0;
  }

  main :global(.button) {
    flex: none;
    height: 2.6rem;
    font: 1rem "Friz Quadrata", serif;
  }

  .preview {
    align-self: center;
    flex: none;
    width: auto;
    max-width: 100%;
    height: auto;
    max-height: 21rem;
    border-radius: 0.75rem;
    background: #2a201b;
  }

  .label {
    padding: 0;
    border: 0;
    background: none;
    color: var(--gold);
    font: inherit;
    text-align: left;
    cursor: pointer;
  }

  .label:hover {
    text-decoration: underline;
  }

  .tags {
    display: flex;
    flex-wrap: wrap;
    gap: 0.35rem;
    margin-top: 0.25rem;
  }

  .tags button {
    padding: 0.2rem 0.6rem;
    border: 0;
    border-radius: 0.45rem;
    background: #ffffff14;
    color: var(--text);
    font: inherit;
    cursor: pointer;
  }

  .tags button:hover {
    background: #ffffff2b;
  }

  /* Its line breaks are the author's own. */
  .description {
    margin: 0;
    overflow-wrap: anywhere;
    font-size: 0.95rem;
    white-space: pre-line;
  }

  code {
    font-family: ui-monospace, Consolas, monospace;
    font-size: 0.8rem;
  }

  table {
    width: 100%;
    border-collapse: collapse;
    font-size: 0.9rem;
  }

  th {
    padding: 0 0.5rem 0.4rem 0;
    color: var(--muted);
    font-weight: 400;
    text-align: left;
  }

  td {
    padding: 0.45rem 0.5rem 0.45rem 0;
    border-top: 1px solid var(--line);
    vertical-align: top;
  }

  .name {
    overflow-wrap: anywhere;
  }

  .number {
    padding-right: 0;
    padding-left: 0.5rem;
    text-align: right;
    white-space: nowrap;
    font-variant-numeric: tabular-nums;
  }

  td a,
  dd a,
  p a {
    color: var(--gold);
    text-decoration: none;
  }

  td a:hover,
  dd a:hover,
  p a:hover {
    text-decoration: underline;
  }

  @media (max-width: 52rem) {
    main {
      padding-inline: 1rem;
    }

    details {
      margin-left: 0;
    }

    details div {
      right: auto;
      left: 0;
    }

    .grid {
      grid-template-columns: repeat(auto-fill, minmax(6.6rem, 1fr));
      gap: 0.9rem 0.6rem;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .picture img {
      transition: none;
    }
  }
</style>
