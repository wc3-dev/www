<!--
  The resource archive: every resource of the vault, each downloaded from the one torrent by a magnet link that
  selects only its files. The list and the torrent are written by scripts/archive.mjs.
-->
<script lang="ts">
import { onMount, tick } from "svelte";
import { type Category, catalog, formatSize, magnet, type Resource } from "#lib/archive/catalog.ts";
import ActionBar from "#lib/ui/ActionBar.svelte";
import Button from "#lib/ui/Button.svelte";
import Divider from "#lib/ui/Divider.svelte";
import Frame from "#lib/ui/Frame.svelte";

const pageSize = 60;
const sorts = { name: "Name", added: "Newest", size: "Largest" };

const counts = Map.groupBy(catalog.resources, (resource) => resource.category);
const categories = (["Model", "Texture", "Icon", "Map", "Other"] as Category[]).filter((category) =>
  counts.has(category),
);

// What a search looks through: the title and the names of the files.
const haystacks = new Map(
  catalog.resources.map((resource) => [
    resource,
    `${resource.title} ${resource.files.map(([name]) => name).join(" ")}`.toLowerCase(),
  ]),
);

let query = $state("");
let category = $state<Category | "All">("All");
let sort = $state<keyof typeof sorts>("name");
let shown = $state(pageSize);
let open = $state<Resource>();
let dialog = $state<HTMLDialogElement>();

const collator = new Intl.Collator("en", { sensitivity: "base", numeric: true });
const order: Record<keyof typeof sorts, (a: Resource, b: Resource) => number> = {
  name: (a, b) => collator.compare(a.title, b.title),
  added: (a, b) => b.added.localeCompare(a.added) || collator.compare(a.title, b.title),
  size: (a, b) => b.size - a.size,
};

let found = $derived.by(() => {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  return catalog.resources
    .filter(
      (resource) =>
        (category === "All" || resource.category === category) &&
        words.every((word) => haystacks.get(resource)?.includes(word)),
    )
    .toSorted(order[sort]);
});

// A changed search starts from the first page again.
$effect(() => {
  void [query, category, sort];
  shown = pageSize;
});

function holds(resource: Resource): string {
  const names = {
    models: "model",
    textures: "texture",
    icons: "icon",
    maps: "map",
    other: "other file",
  };
  return Object.entries(resource.held)
    .map(([kind, n]) => `${n} ${names[kind as keyof typeof names]}${n === 1 ? "" : "s"}`)
    .join(", ");
}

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
  await tick();
  dialog?.showModal();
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

// A link to /archive#<id> opens that resource.
onMount(() => {
  const linked = catalog.resources.find((resource) => resource.id === location.hash.slice(1));
  if (linked) show(linked);
});
</script>

<svelte:head>
  <title>Resource Archive · wc3.dev</title>
  <link rel="icon" type="image/svg+xml" href="/wc3-dev.svg" />
  <meta
    name="description"
    content="An archive of {catalog.resources.length.toLocaleString('en')} Warcraft III models, textures and icons, shared over BitTorrent."
  />
</svelte:head>

<div class="flex min-h-dvh flex-col">
  <main class="mx-auto w-full max-w-6xl flex-1 px-4 pb-12 pt-6">
    <header class="flex flex-col items-center gap-3 text-center">
      <a href="/" aria-label="wc3.dev home">
        <img src="/wc3-dev-text.svg" width="128" height="40" alt="WC3.DEV" />
      </a>
      <h1>Resource Archive</h1>
      <p class="intro">
        {catalog.resources.length.toLocaleString("en")} Warcraft III models, textures and icons,
        {formatSize(catalog.size)} in all, shared as one torrent. A download opens a magnet link in
        your torrent client with only that resource's files selected.
      </p>
      <div class="flex flex-wrap justify-center gap-2">
        <Button href={magnet()}>Download everything</Button>
        <Button href="/archive/{catalog.name}.torrent" download>Torrent file</Button>
      </div>
      <p class="note">
        The file selection needs a client that reads it from the magnet link, such as qBittorrent
        5.3 or later. Other clients offer the whole archive: untick everything but the resource's
        folder.
      </p>
    </header>

    <div class="my-5"><Divider /></div>

    <search class="flex flex-wrap items-center gap-x-4 gap-y-3">
      <input
        class="query"
        type="search"
        placeholder="Search {catalog.resources.length.toLocaleString('en')} resources"
        aria-label="Search resources"
        autocomplete="off"
        spellcheck="false"
        bind:value={query}
      />
      <div class="flex flex-wrap gap-1" role="group" aria-label="Category">
        {#each ["All", ...categories] as const as name}
          <button
            class="chip"
            type="button"
            aria-pressed={category === name}
            onclick={() => (category = name)}
          >
            {name}
            <span>{(name === "All" ? catalog.resources : counts.get(name))?.length}</span>
          </button>
        {/each}
      </div>
      <label class="sort ml-auto">
        Sort
        <select bind:value={sort}>
          {#each Object.entries(sorts) as [value, label]}
            <option {value}>{label}</option>
          {/each}
        </select>
      </label>
    </search>

    <p class="count" aria-live="polite">
      {found.length.toLocaleString("en")}
      {found.length === 1 ? "resource" : "resources"}
    </p>

    <ul class="grid">
      {#each found.slice(0, shown) as resource (resource.id)}
        <li>
          <button class="card" type="button" onclick={() => show(resource)}>
            <span class="thumb">
              {#if resource.thumb}
                <img
                  src="/archive/thumbs/{resource.id}.webp"
                  width={resource.thumb[0]}
                  height={resource.thumb[1]}
                  alt=""
                  loading="lazy"
                  decoding="async"
                />
              {:else}
                <span class="none">No preview</span>
              {/if}
            </span>
            <span class="title">{resource.title}</span>
            <span class="meta">{resource.category} · {formatSize(resource.size)}</span>
          </button>
        </li>
      {/each}
    </ul>

    {#if found.length > shown}
      <p class="mt-6 text-center">
        <Button onclick={() => (shown += pageSize)}>Show more</Button>
      </p>
    {:else if !found.length}
      <p class="empty">No resource matches that search.</p>
    {/if}
  </main>

  <ActionBar>Not affiliated with Blizzard Entertainment</ActionBar>
</div>

<dialog
  bind:this={dialog}
  aria-labelledby="resource-title"
  onclose={closed}
  onpointerdown={(event) => (pressedOutside = outside(event))}
  onpointerup={(event) => pressedOutside && outside(event) && dialog?.close()}
  {...{ closedby: "any" }}
>
  {#if open}
    <Frame variant="gold">
      <div class="flex flex-col gap-4">
        <div class="flex items-start justify-between gap-4">
          <div>
            <h1 id="resource-title">{open.title}</h1>
            <p class="meta">
              {open.category} · {formatSize(open.size)} · added {date(open.added)}
            </p>
            {#if holds(open)}
              <p class="meta">Holds {holds(open)}</p>
            {/if}
          </div>
          <form method="dialog">
            <button class="close" aria-label="Close">×</button>
          </form>
        </div>

        {#if open.thumb}
          <img
            class="preview"
            src="/archive/thumbs/{open.id}.webp"
            width={open.thumb[0]}
            height={open.thumb[1]}
            alt="Preview of {open.title}"
          />
        {/if}

        <div class="flex flex-col items-center gap-2">
          <Button href={magnet(open.first, open.files.length)} autofocus>Download</Button>
          <p class="note">
            In the torrent as <code>{catalog.name}/{open.folder ?? open.title}</code>
          </p>
        </div>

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
            {#each open.files as [name, size], i}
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
      </div>
    </Frame>
  {/if}
</dialog>

<style>
  h1 {
    margin: 0;
    color: var(--gold);
    font-family: Goodmountain, "Friz Quadrata", serif;
    font-size: 2.4rem;
    font-weight: 400;
    line-height: 1.1;
    text-shadow: 1px 1px 0 #000;
  }

  .intro {
    max-width: 44rem;
    margin: 0;
    line-height: 1.5;
    text-shadow: 1px 1px 0 #000;
  }

  .note,
  .count,
  .meta,
  .empty {
    margin: 0;
    color: var(--muted);
    font-size: 0.8rem;
    text-shadow: 1px 1px 0 #000;
  }

  .note {
    max-width: 40rem;
    line-height: 1.5;
    text-align: center;
  }

  .count {
    margin-block: 1rem 0.75rem;
  }

  .empty {
    padding-block: 3rem;
    font-size: 1rem;
    text-align: center;
  }

  /* The game's text field, its ends kept and its middle stretched. */
  .query {
    flex: 1 1 16rem;
    max-width: 24rem;
    height: 30px;
    padding: 0 6px;
    border: 0 solid transparent;
    border-width: 0 8px;
    border-image: url("/ui/input.png") 0 8 fill / 0 8px stretch;
    background: none;
    color: var(--text);
    font: inherit;
    font-size: 0.9rem;
  }

  .query::placeholder {
    color: var(--muted);
    opacity: 0.8;
  }

  .query:focus-visible,
  .chip:focus-visible,
  .card:focus-visible,
  .close:focus-visible,
  select:focus-visible,
  a:focus-visible {
    outline: 1px solid var(--gold);
    outline-offset: 2px;
  }

  .chip {
    padding: 4px 10px;
    border: 1px solid #4a4132;
    border-radius: 3px;
    background: rgb(0 0 0 / 0.45);
    color: var(--muted);
    font: inherit;
    font-size: 0.8rem;
    cursor: pointer;
  }

  .chip span {
    margin-left: 0.25rem;
    opacity: 0.7;
    font-variant-numeric: tabular-nums;
  }

  .chip:hover {
    color: var(--text);
  }

  .chip[aria-pressed="true"] {
    border-color: var(--gold);
    color: var(--gold);
  }

  .sort {
    color: var(--muted);
    font-size: 0.8rem;
  }

  select {
    margin-left: 0.25rem;
    padding: 4px 6px;
    border: 1px solid #4a4132;
    border-radius: 3px;
    background: #14110d;
    color: var(--text);
    font: inherit;
  }

  .grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(100%, 11.5rem), 1fr));
    gap: 0.75rem;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  /* The game's tooltip, as Frame draws it, here as a button. */
  .card {
    position: relative;
    isolation: isolate;
    display: flex;
    flex-direction: column;
    gap: 0.35rem;
    width: 100%;
    height: 100%;
    padding: 10px;
    border: 0;
    background: none;
    color: var(--text);
    font: inherit;
    text-align: left;
    cursor: pointer;
  }

  .card::before,
  .card::after {
    content: "";
    position: absolute;
    z-index: -1;
    pointer-events: none;
  }

  .card::before {
    inset: 4px;
    background: rgb(23 23 48 / 0.9);
    transition: background-color 120ms;
  }

  .card::after {
    inset: 0;
    border: 16px solid transparent;
    border-image: url("/ui/frame-tooltip.png") 16 / 16px stretch;
  }

  .card:hover::before {
    background: rgb(38 38 76 / 0.95);
  }

  .thumb {
    display: flex;
    align-items: center;
    justify-content: center;
    aspect-ratio: 4 / 3;
    overflow: hidden;
    background: rgb(0 0 0 / 0.5);
  }

  .thumb img {
    width: 100%;
    height: 100%;
    object-fit: contain;
  }

  .none {
    color: var(--muted);
    font-size: 0.75rem;
    opacity: 0.7;
  }

  .title {
    padding-inline: 2px;
    overflow-wrap: anywhere;
    font-size: 0.9rem;
    line-height: 1.25;
    text-shadow: 1px 1px 0 #000;
  }

  .card:hover .title {
    color: var(--gold);
  }

  .card .meta {
    margin-top: auto;
    padding-inline: 2px;
  }

  dialog {
    width: min(100vw - 1rem, 40rem);
    max-width: none;
    max-height: calc(100dvh - 1rem);
    /* The reset takes the margin that centres a dialog. */
    margin: auto;
    padding: 0;
    border: 0;
    background: none;
    color: var(--text);
  }

  /* Both rules keep a scroll over the dialog or its backdrop from moving the page behind. */
  dialog:modal {
    overscroll-behavior: contain;
  }

  dialog::backdrop {
    overflow: hidden;
    overscroll-behavior: contain;
    background: rgb(0 0 0 / 0.7);
  }

  dialog h1 {
    font-size: 1.8rem;
    overflow-wrap: anywhere;
  }

  dialog .meta {
    margin-top: 0.25rem;
  }

  .close {
    width: 28px;
    height: 28px;
    border: 1px solid #4a4132;
    border-radius: 3px;
    background: rgb(0 0 0 / 0.45);
    color: var(--muted);
    font: inherit;
    font-size: 1.1rem;
    line-height: 1;
    cursor: pointer;
  }

  .close:hover {
    color: var(--gold);
  }

  .preview {
    align-self: center;
    max-width: 100%;
    width: auto;
    height: auto;
    max-height: 18rem;
    background: rgb(0 0 0 / 0.5);
  }

  code {
    color: var(--text);
    font-family: ui-monospace, Consolas, monospace;
    font-size: 0.75rem;
    overflow-wrap: anywhere;
  }

  table {
    width: 100%;
    border-collapse: collapse;
    font-size: 0.8rem;
  }

  th {
    padding: 0 0.5rem 0.35rem 0;
    color: var(--muted);
    font-weight: 400;
    text-align: left;
  }

  td {
    padding: 0.35rem 0.5rem 0.35rem 0;
    border-top: 1px solid rgb(255 255 255 / 0.08);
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

  td a {
    color: var(--gold);
    text-decoration: none;
  }

  td a:hover {
    text-decoration: underline;
  }
</style>
