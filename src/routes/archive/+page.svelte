<!--
  The asset archive: every resource of every collection, each downloaded from the one torrent by a magnet link that
  selects only its files. The lists and the torrent are written by scripts/archive.mjs. It is laid out as a browser
  of resources in the docs site's colours, without the game interface of the landing page.
-->
<script lang="ts">
import { onMount, tick } from "svelte";
import { SvelteSet } from "svelte/reactivity";
import {
  archive,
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
import {
  countSeeds,
  type Health,
  health,
  healthNames,
  healths,
  loadSwarm,
  type Swarm,
} from "#lib/archive/swarm.ts";

const pageSize = 60;
const sorts = { name: "Name", added: "Newest", size: "Largest", seeds: "Most seeds" };
const total = archive.resources.toLocaleString("en");
const listed = categories.filter((name) => archive.categories[name]);
const label = (collection: string) => collection[0].toUpperCase() + collection.slice(1);

// The index is some megabytes, so it is fetched once the page is up rather than built into it. It is kept in the
// order of the titles, which is the order the page starts in.
let resources = $state.raw<Resource[]>();
let failed = $state(false);

// Who is sharing the torrent, asked for apart from the index: a new check of the peers can take some seconds.
let swarm = $state.raw<Swarm>();
let swarmFailed = $state(false);
let now = $state(Date.now());

let query = $state("");
let category = $state<Category | "All">("All");
let collection = $state("All");
let seeding = $state<Health | "All">("All");
let sort = $state<keyof typeof sorts>("name");
let shown = $state(pageSize);

let open = $state.raw<Resource>();
let details = $state.raw<Details>();
let dialog = $state<HTMLDialogElement>();
// The previews that did not load, shown as resources without one.
const broken = new SvelteSet<string>();

let seeds = $derived(resources && swarm && countSeeds(resources, swarm));
let healthCounts = $derived.by(() => {
  const counts: Record<Health, number> = { healthy: 0, vulnerable: 0, critical: 0, seedless: 0 };
  for (const n of seeds ?? []) counts[health(n)]++;
  return counts;
});

let found = $derived.by(() => {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const matches = (resources ?? []).filter(
    (resource) =>
      (category === "All" || resource.category === category) &&
      (collection === "All" || resource.collection === collection) &&
      (seeding === "All" || !seeds || health(seeds[resource.position]) === seeding) &&
      words.every((word) => resource.key.includes(word)),
  );
  if (sort === "added")
    matches.sort((a, b) => (a.added < b.added ? 1 : a.added > b.added ? -1 : 0));
  if (sort === "size") matches.sort((a, b) => b.size - a.size);
  if (sort === "seeds" && seeds) {
    const counts = seeds;
    matches.sort((a, b) => counts[b.position] - counts[a.position]);
  }
  return matches;
});
let foundSize = $derived(found.reduce((sum, resource) => sum + resource.size, 0));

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

function ago(time: string): string {
  const minutes = Math.max(0, Math.floor((now - Date.parse(time)) / 60000));
  if (minutes < 1) return "Just now";
  return minutes < 60
    ? `${plural(minutes, "minute")} ago`
    : `${plural(Math.floor(minutes / 60), "hour")} ago`;
}

const clock = (time: string, timeZone?: string) =>
  new Date(time).toLocaleTimeString(timeZone && "en-GB", { timeZone });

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
  if (!dialog?.open) dialog?.showModal();
  history.replaceState(history.state, "", `#${resource.id}`);
}

function closed() {
  open = undefined;
  history.replaceState(history.state, "", location.pathname + location.search);
}

// Where the browser has no closedby, a press and release outside the dialog closes it.
let pressedOutside = false;
function outside(event: PointerEvent): boolean {
  if (!dialog || "closedBy" in HTMLDialogElement.prototype) return false;
  const box = dialog.getBoundingClientRect();
  return (
    event.clientX < box.left ||
    event.clientX > box.right ||
    event.clientY < box.top ||
    event.clientY > box.bottom
  );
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

onMount(() => {
  loadSwarm().then(
    (loaded) => {
      now = Date.now();
      swarm = loaded;
    },
    () => {
      swarmFailed = true;
    },
  );
  const timer = setInterval(() => {
    now = Date.now();
  }, 30000);
  return () => clearInterval(timer);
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

<div class="archive">
  <header class="top">
    <div class="top-inner">
      <a class="brand" href="/">WC3<span>.DEV</span></a>
      <nav class="sites" aria-label="wc3.dev sites">
        <a href="https://docs.wc3.dev">Documentation</a>
        <a href="https://notes.wc3.dev">Patch Notes</a>
        <a href="/archive" aria-current="page">Asset Archive</a>
      </nav>
      <search>
        <input
          type="search"
          placeholder="Search {total} resources"
          aria-label="Search resources"
          autocomplete="off"
          spellcheck="false"
          bind:value={query}
        />
      </search>
    </div>
  </header>

  <div class="layout">
    <aside class="filters" aria-label="Filters">
      <fieldset>
        <legend>Type</legend>
        {#each ["All", ...listed] as const as name}
          <label>
            <input type="radio" name="category" value={name} bind:group={category} />
            <span>{name}</span>
            <small>
              {(name === "All" ? archive.resources : archive.categories[name]).toLocaleString("en")}
            </small>
          </label>
        {/each}
      </fieldset>

      {#if collections.length > 1}
        <fieldset>
          <legend>Collection</legend>
          {#each ["All", ...collections] as name}
            <label>
              <input type="radio" name="collection" value={name} bind:group={collection} />
              <span>{name === "All" ? name : label(name)}</span>
              <small>
                {(name === "All"
                  ? archive.resources
                  : archive.collections[name as keyof typeof archive.collections]
                ).toLocaleString("en")}
              </small>
            </label>
          {/each}
        </fieldset>
      {/if}

      {#if seeds}
        <fieldset>
          <legend>Seeding</legend>
          {#each ["All", ...healths] as const as name}
            <label>
              <input type="radio" name="seeding" value={name} bind:group={seeding} />
              <span>{name === "All" ? name : healthNames[name][0]}</span>
              <small>
                {(name === "All" ? archive.resources : healthCounts[name]).toLocaleString("en")}
              </small>
            </label>
          {/each}
        </fieldset>
      {/if}

      <details class="about">
        <summary>How to download</summary>
        <p>
          The whole archive is one torrent. A download opens a magnet link in your torrent client
          with only that resource's files selected.
        </p>
        <p>
          The selection needs a client that reads it from the magnet link, such as
          <a href="https://www.qbittorrent.org/">qBittorrent</a> 5.3 or later. Other clients offer the
          whole archive: untick everything but the resource's folder.
        </p>
      </details>
    </aside>

    <main>
      <div class="intro">
        <h1>Asset Archive</h1>
        <p>
          {total} Warcraft III models, textures and icons. Download them with
          <a href="https://www.qbittorrent.org/">qBittorrent</a>.
        </p>
      </div>

      <details class="network" open>
        <summary><h2>Network summary</h2></summary>
        <div class="panels">
          <section>
            <h3>Catalog</h3>
            <dl>
              <div><dt>Total assets</dt><dd>{total}</dd></div>
              <div><dt>Total size</dt><dd>{formatSize(archive.size)}</dd></div>
              <div>
                <dt>Matching assets</dt>
                <dd>{resources ? found.length.toLocaleString("en") : "–"}</dd>
              </div>
              <div><dt>Matching size</dt><dd>{resources ? formatSize(foundSize) : "–"}</dd></div>
            </dl>
          </section>
          <section>
            <h3>Swarm</h3>
            <dl>
              <div><dt>Seeds</dt><dd>{swarm?.seeds.toLocaleString("en") ?? "–"}</dd></div>
              <div><dt>Leechers</dt><dd>{swarm?.leechers.toLocaleString("en") ?? "–"}</dd></div>
              <div>
                <dt>Total peers</dt>
                <dd>{swarm ? (swarm.seeds + swarm.leechers).toLocaleString("en") : "–"}</dd>
              </div>
              <div>
                <dt>Ratio</dt>
                <dd>
                  {#if !swarm || (!swarm.seeds && !swarm.leechers)}
                    –
                  {:else}
                    {swarm.leechers ? (swarm.seeds / swarm.leechers).toFixed(2) : "∞"}
                  {/if}
                </dd>
              </div>
            </dl>
          </section>
          <section>
            <h3>Asset health</h3>
            <dl>
              {#each healths as name}
                <div>
                  <dt>{healthNames[name][0]} <small>{healthNames[name][1]}</small></dt>
                  <dd class={name}>{seeds ? healthCounts[name].toLocaleString("en") : "–"}</dd>
                </div>
              {/each}
            </dl>
          </section>
          <section>
            <h3>Last check</h3>
            <dl>
              <div><dt>UTC</dt><dd>{swarm ? clock(swarm.checked, "UTC") : "–"}</dd></div>
              <div><dt>Your time</dt><dd>{swarm ? clock(swarm.checked) : "–"}</dd></div>
              <div>
                <dt>Peers that answered</dt>
                <dd>
                  {swarm
                    ? `${swarm.reached} of ${Math.max(swarm.reached, swarm.seeds + swarm.leechers)}`
                    : "–"}
                </dd>
              </div>
            </dl>
            <p aria-live="polite">
              {#if swarm}
                {ago(swarm.checked)}
              {:else if swarmFailed}
                The check did not work. Reload the page to try again.
              {:else}
                Checking who is sharing
              {/if}
            </p>
          </section>
        </div>
      </details>

      <div class="toolbar">
        <p class="count" aria-live="polite">
          {#if resources}
            {found.length.toLocaleString("en")}
            {found.length === 1 ? "resource" : "resources"}
          {:else if failed}
            The list of resources did not load. Reload the page to try again.
          {:else}
            Loading the list of resources
          {/if}
        </p>
        <label class="sort">
          Sort
          <select bind:value={sort}>
            {#each Object.entries(sorts) as [value, text]}
              <option {value} disabled={value === "seeds" && !seeds}>{text}</option>
            {/each}
          </select>
        </label>
      </div>

      <ul class="grid">
        {#each found.slice(0, shown) as resource (resource.id)}
          <li>
            <button class="card" type="button" onclick={() => show(resource)}>
              {#if resource.thumb && !broken.has(resource.id)}
                <img
                  src="{thumbs}/{resource.id}.webp"
                  width={resource.thumb[0]}
                  height={resource.thumb[1]}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  onerror={() => broken.add(resource.id)}
                />
              {:else}
                <span class="media">No preview</span>
              {/if}
              <strong>{resource.title}</strong>
              <span class="meta">
                <span>{resource.category}</span>
                <span>{formatSize(resource.size)}</span>
              </span>
              {#if seeds}
                {@const n = seeds[resource.position]}
                <span class="seeds {health(n)}">{plural(n, "seed")}</span>
              {/if}
            </button>
          </li>
        {/each}
      </ul>

      {#if found.length > shown}
        <!-- Made anew for each page, so that it is noticed again if it is still in view after the page is added. -->
        {#key shown}
          <p class="more" {@attach nearEnd}>
            <button class="action" type="button" onclick={() => (shown += pageSize)}>
              Show more
            </button>
          </p>
        {/key}
      {:else if resources && !found.length}
        <p class="empty">No resource matches that search.</p>
      {/if}
    </main>
  </div>

  <footer class="foot">Not affiliated with Blizzard Entertainment</footer>

  <dialog
    bind:this={dialog}
    aria-labelledby="resource-title"
    onclose={closed}
    onpointerdown={(event) => (pressedOutside = outside(event))}
    onpointerup={(event) => pressedOutside && outside(event) && dialog?.close()}
    {...{ closedby: "any" }}
  >
    {#if open}
      <header>
        <h1 id="resource-title">{open.title}</h1>
        <form method="dialog">
          <button class="close" aria-label="Close">×</button>
        </form>
      </header>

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
        <div class="wide">
          <dt>In the torrent</dt>
          <dd><code>{archive.name}/{open.collection}/{open.folder}</code></dd>
        </div>
      </dl>

      <a class="action primary" href={magnet(open.first, open.count)} autofocus>
        Download {open.count === 1 ? "file" : `${open.count} files`}
      </a>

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
  </dialog>
</div>

<style>
  /* The docs site's colours and type, in place of the landing page's game interface. */
  :global(html:has(.archive)) {
    background: #171513;
    font-family: system-ui, "Segoe UI", sans-serif;
  }

  :global(html:has(.archive) body) {
    background: none;
  }

  .archive {
    --canvas: #171513;
    --surface: #201d19;
    --sunken: #100e0d;
    --line: #423a31;
    --text: #eee8df;
    --muted: #beb1a1;
    --gold: #f3cb79;
    --ember: #341f19;
    --green: #9ccc78;
    --orange: #f0a35e;
    --red: #f08a7c;
    --header-height: 65px;
    display: flex;
    flex-direction: column;
    min-height: 100dvh;
    color: var(--text);
    line-height: 1.5;
  }

  .archive :focus-visible {
    outline: 2px solid var(--gold);
    outline-offset: 3px;
  }

  .top {
    position: sticky;
    top: 0;
    z-index: 10;
    border-bottom: 1px solid var(--line);
    background: var(--sunken);
  }

  .top-inner {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr) minmax(12rem, 22rem);
    align-items: center;
    gap: clamp(1rem, 3vw, 3rem);
    width: min(100% - 3rem, 90rem);
    min-height: var(--header-height);
    margin: auto;
  }

  .brand {
    color: var(--text);
    font-size: 1.2rem;
    font-weight: 850;
    letter-spacing: -0.045em;
    text-decoration: none;
    white-space: nowrap;
  }

  .brand span {
    color: var(--gold);
  }

  .sites {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.3rem;
    font-size: 0.865rem;
  }

  .sites a {
    padding: 0.45rem 0.7rem;
    border-radius: 0.35rem;
    color: var(--muted);
    text-decoration: none;
  }

  .sites a:hover {
    background: var(--surface);
    color: var(--text);
  }

  .sites [aria-current] {
    background: var(--ember);
    color: var(--gold);
  }

  input[type="search"],
  select {
    padding: 0.5rem 0.75rem;
    border: 1px solid var(--line);
    border-radius: 0.4rem;
    background: var(--surface);
    color: var(--text);
    font: inherit;
    font-size: 0.875rem;
  }

  input[type="search"] {
    width: 100%;
  }

  input::placeholder {
    color: var(--muted);
  }

  .layout {
    display: grid;
    grid-template-columns: 14rem minmax(0, 1fr);
    flex: 1;
    width: min(100% - 3rem, 90rem);
    margin: 0 auto;
  }

  .filters {
    position: sticky;
    top: var(--header-height);
    align-self: start;
    max-height: calc(100dvh - var(--header-height));
    overflow: auto;
    padding: 2rem 1rem 2rem 0;
    font-size: 0.875rem;
    scrollbar-width: thin;
  }

  fieldset {
    margin: 0 0 1.35rem;
    padding: 0;
    border: 0;
  }

  legend {
    margin: 0 0.65rem 0.35rem;
    padding: 0;
    font-weight: 650;
  }

  fieldset label {
    display: flex;
    align-items: baseline;
    gap: 0.5rem;
    padding: 0.4rem 0.65rem;
    border-radius: 0.3rem;
    color: var(--muted);
    cursor: pointer;
  }

  fieldset label:hover {
    background: var(--surface);
    color: var(--text);
  }

  /* The radio stays focusable and read out; the row shows which one is chosen. */
  fieldset input {
    position: absolute;
    opacity: 0;
    pointer-events: none;
  }

  fieldset label:has(:checked) {
    background: var(--ember);
    color: var(--gold);
  }

  fieldset label:has(:focus-visible) {
    outline: 2px solid var(--gold);
    outline-offset: 1px;
  }

  fieldset small {
    margin-left: auto;
    font-size: 0.8rem;
    font-variant-numeric: tabular-nums;
    opacity: 0.75;
  }

  .about {
    margin: 0 0.65rem;
    color: var(--muted);
  }

  .about summary {
    color: var(--text);
    font-weight: 650;
    cursor: pointer;
  }

  .about p {
    margin: 0.6rem 0 0;
    font-size: 0.825rem;
  }

  main {
    min-width: 0;
    padding: clamp(1.25rem, 3vw, 2.5rem);
    padding-right: 0;
    border-left: 1px solid var(--line);
  }

  .intro {
    padding-bottom: 1.5rem;
    border-bottom: 1px solid var(--line);
  }

  h1 {
    margin: 0;
    font-size: 1.75rem;
    font-weight: 750;
    letter-spacing: -0.02em;
    line-height: 1.2;
  }

  .intro p {
    margin: 0.35rem 0 0;
    color: var(--muted);
  }

  .action {
    display: inline-block;
    padding: 0.5rem 0.9rem;
    border: 1px solid var(--line);
    border-radius: 0.4rem;
    background: var(--surface);
    color: var(--text);
    font: inherit;
    font-size: 0.875rem;
    font-weight: 600;
    text-decoration: none;
    cursor: pointer;
  }

  .action:hover {
    border-color: var(--gold);
  }

  .action.primary {
    border-color: var(--gold);
    background: var(--gold);
    color: #201a0d;
  }

  .action.primary:hover {
    background: #f7d892;
  }

  .network {
    padding-block: 1.1rem;
    border-bottom: 1px solid var(--line);
  }

  .network summary {
    width: fit-content;
    cursor: pointer;
  }

  .network h2 {
    display: inline;
    margin: 0;
    font-size: 1rem;
    font-weight: 650;
  }

  .panels {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 14.5rem), 1fr));
    gap: 0.75rem;
    margin-top: 0.85rem;
  }

  .panels section {
    padding: 0.85rem 1rem;
    border: 1px solid var(--line);
    border-radius: 0.5rem;
    background: var(--surface);
  }

  .panels h3 {
    margin: 0 0 0.55rem;
    padding-bottom: 0.45rem;
    border-bottom: 1px solid var(--line);
    color: var(--gold);
    font-size: 0.875rem;
    font-weight: 650;
  }

  .panels dl {
    display: block;
  }

  .panels dl div {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 0.75rem;
    padding-block: 0.15rem;
  }

  .panels dt {
    font-size: inherit;
  }

  .panels dt small {
    font-size: 0.75rem;
    white-space: nowrap;
    opacity: 0.75;
  }

  .panels dd {
    font-weight: 650;
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }

  .panels p {
    margin: 0.35rem 0 0;
    color: var(--muted);
    font-size: 0.825rem;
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

  .toolbar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
    margin-block: 1rem;
  }

  .count,
  .sort {
    margin: 0;
    color: var(--muted);
    font-size: 0.875rem;
  }

  .sort select {
    margin-left: 0.35rem;
    padding-block: 0.35rem;
  }

  .grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(100%, 11.5rem), 1fr));
    gap: 0.75rem;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .card {
    display: flex;
    flex-direction: column;
    width: 100%;
    height: 100%;
    padding: 0;
    overflow: hidden;
    border: 1px solid var(--line);
    border-radius: 0.5rem;
    background: var(--surface);
    color: var(--text);
    font: inherit;
    text-align: left;
    cursor: pointer;
  }

  .card:hover {
    border-color: var(--gold);
  }

  .card img,
  .card .media {
    width: 100%;
    height: auto;
    aspect-ratio: 4 / 3;
    background: var(--sunken);
  }

  /* A model's render is shown whole, with the dark of the panel around it, rather than cropped to the frame. */
  .card img {
    object-fit: contain;
  }

  .card .media {
    display: grid;
    place-items: center;
    color: var(--muted);
    font-size: 0.75rem;
    opacity: 0.7;
  }

  .card strong {
    padding: 0.6rem 0.7rem 0;
    overflow-wrap: anywhere;
    font-size: 0.875rem;
    font-weight: 600;
    line-height: 1.3;
  }

  .card .meta {
    display: flex;
    justify-content: space-between;
    gap: 0.5rem;
    margin-top: auto;
    padding: 0.45rem 0.7rem 0.6rem;
    color: var(--muted);
    font-size: 0.775rem;
  }

  .card .seeds {
    padding: 0 0.7rem 0.6rem;
    font-size: 0.775rem;
  }

  .more,
  .empty {
    margin: 1.5rem 0 0;
    color: var(--muted);
    text-align: center;
  }

  .empty {
    padding-block: 2.5rem;
  }

  .foot {
    padding: 1.25rem;
    border-top: 1px solid var(--line);
    color: var(--muted);
    font-size: 0.8rem;
    text-align: center;
  }

  dialog {
    width: min(100vw - 1.5rem, 40rem);
    max-width: none;
    max-height: calc(100dvh - 1.5rem);
    /* The reset takes the margin that centres a dialog. */
    margin: auto;
    padding: 1.5rem;
    border: 1px solid var(--line);
    border-radius: 0.5rem;
    background: var(--surface);
    color: var(--text);
    box-shadow: 0 0.75rem 2rem #0008;
  }

  dialog[open] {
    display: flex;
    flex-direction: column;
    gap: 1.1rem;
  }

  /* Both rules keep a scroll over the dialog or its backdrop from moving the page behind. */
  dialog:modal {
    overscroll-behavior: contain;
  }

  dialog::backdrop {
    overflow: hidden;
    overscroll-behavior: contain;
    background: rgb(0 0 0 / 0.65);
  }

  dialog header {
    display: flex;
    align-items: start;
    justify-content: space-between;
    gap: 1rem;
  }

  dialog h1 {
    font-size: 1.35rem;
    overflow-wrap: anywhere;
  }

  .close {
    width: 2rem;
    height: 2rem;
    border: 1px solid var(--line);
    border-radius: 0.4rem;
    background: var(--canvas);
    color: var(--muted);
    font: inherit;
    font-size: 1.1rem;
    line-height: 1;
    cursor: pointer;
  }

  .close:hover {
    border-color: var(--gold);
    color: var(--text);
  }

  .preview {
    align-self: center;
    width: auto;
    max-width: 100%;
    height: auto;
    max-height: 18rem;
    border-radius: 0.35rem;
    background: var(--sunken);
  }

  dl {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(7rem, 1fr));
    gap: 0.75rem 1rem;
    margin: 0;
    font-size: 0.875rem;
  }

  dl .wide {
    grid-column: 1 / -1;
  }

  dt {
    color: var(--muted);
    font-size: 0.775rem;
  }

  dd {
    margin: 0;
    overflow-wrap: anywhere;
  }

  code {
    font-family: ui-monospace, Consolas, monospace;
    font-size: 0.8rem;
  }

  dialog .action {
    align-self: start;
  }

  table {
    width: 100%;
    border-collapse: collapse;
    font-size: 0.825rem;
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
  p a {
    color: var(--gold);
    text-decoration: none;
  }

  td a:hover,
  p a:hover {
    text-decoration: underline;
  }

  @media (max-width: 52rem) {
    .top,
    .filters {
      position: static;
    }

    .top-inner {
      grid-template-columns: auto minmax(0, 1fr);
      gap: 0.45rem 1rem;
      width: calc(100% - 2rem);
      padding-block: 0.8rem;
    }

    .sites {
      grid-column: 1 / -1;
      grid-row: 2;
    }

    .layout {
      grid-template-columns: minmax(0, 1fr);
      width: 100%;
    }

    .filters {
      max-height: none;
      padding: 0.75rem 1rem;
      border-bottom: 1px solid var(--line);
    }

    /* The filters as rows of pills rather than lists. */
    fieldset {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 0.3rem;
      margin-bottom: 0.6rem;
    }

    legend {
      float: left;
      width: 5.5rem;
      margin: 0;
    }

    fieldset label {
      padding: 0.3rem 0.6rem;
      border: 1px solid var(--line);
    }

    fieldset small {
      margin-left: 0;
    }

    .about {
      margin: 0;
    }

    main {
      padding: 1.25rem 1rem;
      border-left: 0;
    }
  }
</style>
