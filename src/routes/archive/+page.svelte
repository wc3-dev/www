<!--
  The asset archive: every resource of every collection, each downloaded from the one torrent by a magnet link that
  selects only its files. The lists and the torrent are written by scripts/archive.mjs. The page starts from its
  search, which suggests the authors and tags that match what is typed.
-->
<script lang="ts">
import { onMount, tick } from "svelte";
import { SvelteSet } from "svelte/reactivity";
import {
  archive,
  byNewest,
  type Category,
  categories,
  collections,
  type Details,
  formatSize,
  loadDetails,
  loadIndex,
  magnet,
  type Resource,
  thumbs,
} from "#lib/archive/catalog.ts";
import { previews } from "#lib/archive/previews.ts";
import Shell from "#lib/archive/Shell.svelte";
import {
  countHealth,
  countSeeds,
  type Health,
  health,
  healthNames,
  healths,
  loadSwarm,
  type Swarm,
} from "#lib/archive/swarm.ts";
import Ask from "#lib/finder/Ask.svelte";
import Drawer from "#lib/finder/Drawer.svelte";
import Filters from "#lib/finder/Filters.svelte";
import Button from "#lib/ui/Button.svelte";

const pageSize = 60;
const sorts = { added: "Newest", name: "Name", size: "Largest", seeds: "Most seeds" };
// What is suggested before anything is typed.
const starters = "undead human orc naga demon building sfx weapon fire skeleton".split(" ");
const total = archive.resources.toLocaleString("en");
const listed = categories.filter((name) => archive.categories[name]);
const label = (collection: string) => collection[0].toUpperCase() + collection.slice(1);

// The index is some megabytes, so it is fetched once the page is up rather than built into it. It is kept in the
// order of the titles, which the other orders fall back on.
let resources = $state.raw<Resource[]>();
let failed = $state(false);

// The torrent's swarm, asked for apart from the index: a new check of the peers can take some seconds.
let swarm = $state.raw<Swarm>();

let query = $state("");
let category = $state<Category | "All">("All");
let collection = $state("All");
let seeding = $state<Health | "All">("All");
let sort = $state<keyof typeof sorts>("added");
let shown = $state(pageSize);

let open = $state.raw<Resource>();
let details = $state.raw<Details>();
let drawer = $state<Drawer>();
let ask = $state<Ask>();
// The previews that did not load, shown as resources without one.
const broken = new SvelteSet<string>();
const preview = previews(broken);

let seeds = $derived(resources && swarm && countSeeds(resources, swarm));
let healthCounts = $derived(countHealth(seeds ?? []));

// What the filters leave, whatever is searched for.
let pool = $derived(
  (resources ?? []).filter(
    (resource) =>
      (category === "All" || resource.category === category) &&
      (collection === "All" || resource.collection === collection) &&
      (seeding === "All" || !seeds || health(seeds[resource.position]) === seeding),
  ),
);

function matching(text: string): Resource[] {
  const words = text.toLowerCase().split(/\s+/).filter(Boolean);
  return pool.filter((resource) => words.every((word) => resource.key.includes(word)));
}

let found = $derived.by(() => {
  const matches = matching(query);
  if (sort === "added") matches.sort(byNewest);
  if (sort === "size") matches.sort((a, b) => b.size - a.size);
  if (sort === "seeds" && seeds) {
    const counts = seeds;
    matches.sort((a, b) => counts[b.position] - counts[a.position]);
  }
  return matches;
});

// Every author and tag, those of the most resources first.
let terms = $derived.by(() => {
  const counts = new Map<string, number>();
  for (const { author, tags } of resources ?? [])
    for (const term of new Set([...tags, author ?? ""].map((name) => name.toLowerCase())))
      if (term) counts.set(term, (counts.get(term) ?? 0) + 1);
  return [...counts].sort((a, b) => b[1] - a[1]).map(([term]) => term);
});

// Each with how many resources searching for it finds, and one of them for its picture.
let suggestions = $derived.by(() => {
  const text = query.trim().toLowerCase();
  const names = text
    ? terms.filter((term) => term !== text && term.includes(text)).slice(0, 8)
    : starters;
  if (!resources) return names.map((name) => ({ name, n: undefined, resource: undefined }));
  const used = new Set<Resource>();
  return names
    .map((name) => {
      const matches = matching(name);
      const pictured = matches
        .filter((resource) => resource.thumb && !broken.has(resource.id) && !used.has(resource))
        .sort(byNewest);
      // One that is tagged with it shows it better than one that only has it in its title.
      const tagged = pictured.filter(({ tags }) => tags.includes(name));
      const resource = tagged.find((r) => r.category === "Model") ?? tagged[0] ?? pictured[0];
      if (resource) used.add(resource);
      return { name, n: matches.length, resource };
    })
    .filter(({ n }) => n);
});

function look(text: string) {
  query = text;
  drawer?.close();
  scrollTo(0, 0);
  ask?.focus();
}

// A changed search starts from the first page again.
$effect(() => {
  void [query, category, collection, seeding, sort];
  shown = pageSize;
});

function holds(held: Details["held"]): string {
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
    <Ask
      title="Asset Archive"
      placeholder="Search by name, author or tag"
      label="Search the Asset Archive"
      bind:value={query}
      bind:this={ask}
    >
        {#each suggestions as { name, n, resource } (name)}
          <li>
            <button class="suggestion" type="button" onclick={() => look(name)}>
              <span class="picture">
                {#if resource}
                  {#key resource.id}
                    <img alt="" decoding="async" {@attach preview(resource.id)} />
                  {/key}
                {/if}
              </span>
              {name}
              <small>{n?.toLocaleString("en") ?? ""}</small>
            </button>
          </li>
        {/each}
    </Ask>

    <Filters>
      <fieldset>
        <legend class="sr-only">Type</legend>
        {#each ["All", ...listed] as const as name}
          <label>
            <input
              class="sr-only"
              type="radio"
              name="category"
              value={name}
              bind:group={category}
            />
            {name}
            <small>
              {(name === "All" ? archive.resources : archive.categories[name]).toLocaleString("en")}
            </small>
          </label>
        {/each}
      </fieldset>
      <div class="selects">
        {#if collections.length > 1}
          <select aria-label="Collection" bind:value={collection}>
            <option value="All">All collections</option>
            {#each collections as name}
              <option value={name}>
                {label(name)} ({archive.collections[
                  name as keyof typeof archive.collections
                ].toLocaleString("en")})
              </option>
            {/each}
          </select>
        {/if}
        {#if seeds}
          <select aria-label="Seeding" bind:value={seeding}>
            <option value="All">Any seeding</option>
            {#each healths as name}
              <option value={name}>
                {healthNames[name][0]}, {healthNames[name][1]} ({healthCounts[name].toLocaleString(
                  "en",
                )})
              </option>
            {/each}
          </select>
        {/if}
        <select aria-label="Sort" bind:value={sort}>
          {#each Object.entries(sorts) as [value, text]}
            <option {value} disabled={value === "seeds" && !seeds}>{text}</option>
          {/each}
        </select>
      </div>
    </Filters>

    <div class="toolbar">
      <p aria-live="polite">
        {#if resources}
          {plural(found.length, "resource")}
        {:else if failed}
          The list of resources did not load. Reload the page to try again.
        {:else}
          Loading the list of resources
        {/if}
      </p>
      <details>
        <summary>How to download</summary>
        <div>
          <p>
            The whole archive is one torrent. A download opens a magnet link in your torrent client
            with only that resource's files selected.
          </p>
          <p>
            The selection needs a client that reads it from the magnet link, such as
            <a href="https://www.qbittorrent.org/">qBittorrent</a> 5.3 or later. Other clients offer
            the whole archive: untick everything but the resource's folder.
          </p>
        </div>
      </details>
    </div>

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
              {resource.category}, {formatSize(resource.size)}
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
    {:else if resources && !found.length}
      <p class="more">No resource matches that search.</p>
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
        <div><dt>Type</dt><dd>{open.category}</dd></div>
        <div><dt>Size</dt><dd>{formatSize(open.size)}</dd></div>
        <div><dt>Added</dt><dd>{date(open.added)}</dd></div>
        <div><dt>Collection</dt><dd>{label(open.collection)}</dd></div>
        {#if seeds}
          {@const n = seeds[open.position]}
          <div>
            <dt>Seeds</dt>
            <dd class={health(n)}>{n.toLocaleString("en")} · {healthNames[health(n)][0]}</dd>
          </div>
        {/if}
        {#if details && holds(details.held)}
          <div class="wide"><dt>Holds</dt><dd>{holds(details.held)}</dd></div>
        {/if}
        {#if open.tags.length}
          <div class="wide">
            <dt>Tags</dt>
            <dd class="tags">
              {#each open.tags as tag}
                <button type="button" onclick={() => look(tag)}>{tag}</button>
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
    padding: 0 1.5rem 3rem;
  }

  a {
    color: var(--gold);
  }

  .suggestion .picture {
    width: 2.25rem;
    border-radius: 0.45rem;
  }

  .toolbar {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    gap: 0.25rem 1rem;
    margin: 0.9rem 0;
    color: var(--muted);
  }

  .toolbar p {
    margin: 0;
  }

  details {
    position: relative;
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
    margin-top: 0.4rem;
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
