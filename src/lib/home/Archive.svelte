<!--
  The asset archive as a wall of previews, newest first, which goes on as it is scrolled. Each opens in the archive's
  panel, over the homepage. It starts with those built into the page. The whole index is fetched once the visitor
  scrolls, searches or picks a type.
-->
<script lang="ts">
import { SvelteSet } from "svelte/reactivity";
import { archive, byNewest, loadIndex, type Resource } from "#lib/archive/catalog.ts";
import Panel from "#lib/archive/Panel.svelte";
import { previews } from "#lib/archive/previews.ts";
import { loadSwarm, type Swarm, seedCounter } from "#lib/archive/swarm.ts";
import Side from "./Side.svelte";

let { newest }: { newest: Resource[] } = $props();

const batch = 48;
const types = ["All", "Models", "Textures", "Icons"];
// What a resource of each type holds, as the archive names it.
const contents: Record<string, string> = { Models: "Model", Textures: "Textures", Icons: "Icons" };

let all = $state.raw<Resource[]>();
let failed = $state(false);
let query = $state("");
let type = $state("All");
let shown = $state(batch);
let wall = $state<HTMLElement>();
let panel = $state<Panel>();
let swarm = $state.raw<Swarm>();
// The previews that did not load, shown by name.
const broken = new SvelteSet<string>();

let words = $derived(query.toLowerCase().split(/\s+/).filter(Boolean));
let filtered = $derived(words.length > 0 || type !== "All");
let found = $derived.by(() => {
  if (!all) return filtered ? [] : newest;
  if (!filtered) return all;
  const held = contents[type];
  return all.filter(
    (resource) =>
      (!held || resource.holds.includes(held)) &&
      words.every((word) => resource.key.includes(word)),
  );
});
let total = $derived(filtered ? (all ? found.length : undefined) : archive.resources);

let loading = false;
async function load() {
  if (all || loading) return;
  loading = true;
  failed = false;
  try {
    all = (await loadIndex()).sort(byNewest);
  } catch {
    failed = true;
  }
  loading = false;
}

// A changed search starts from the top again.
function changed() {
  shown = batch;
  wall?.scrollTo(0, 0);
  load();
}

// The links are to the resource on the archive's page, for when they are opened in a new tab or without scripts.
function open(event: MouseEvent, resource: Resource) {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  panel?.show(resource);
  if (swarm) return;
  // Without an answer the panel is the same but for the seeds.
  loadSwarm().then(
    (loaded) => {
      swarm = loaded;
    },
    () => {},
  );
}

const preview = previews(broken, ".wall");

// Shows the next batch once the end is near. The end is put in anew after each, and so looked at anew.
function end(node: HTMLElement) {
  const observer = new IntersectionObserver(
    (entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      if (all) shown += batch;
      else if (!failed) load();
    },
    { root: node.closest(".wall"), rootMargin: "0px 0px 600px" },
  );
  observer.observe(node);
  return () => observer.disconnect();
}
</script>

<Side at="right" title="Archive" href="/archive">
  {#snippet count()}
    <span role="status">
      {#if total !== undefined}
        {total.toLocaleString("en")}<span class="noun">{total === 1 ? " asset" : " assets"}</span>
      {/if}
    </span>
  {/snippet}

  <search>
    <input
      type="search"
      placeholder="Search the archive"
      aria-label="Search the Asset Archive"
      autocomplete="off"
      spellcheck="false"
      bind:value={query}
      oninput={changed}
    />
    <fieldset>
      <legend class="sr-only">Type</legend>
      {#each types as name}
        <label>
          <input
            class="sr-only"
            type="radio"
            name="type"
            value={name}
            bind:group={type}
            onchange={changed}
          />
          {name}
        </label>
      {/each}
    </fieldset>
  </search>

  <div class="wall" bind:this={wall}>
    <ul>
      {#each found.slice(0, shown) as resource (resource.id)}
        {@const pictured = resource.thumb && !broken.has(resource.id)}
        <li>
          <a
            href="/archive#{resource.id}"
            class:bare={!pictured}
            onclick={(event) => open(event, resource)}
          >
            {#if pictured}
              <img alt="" decoding="async" {@attach preview(resource.id)} />
            {/if}
            <span class="name"><span>{resource.title}</span></span>
          </a>
        </li>
      {/each}
    </ul>
    {#if failed}
      <p>The archive did not load. <button type="button" onclick={load}>Try again</button></p>
    {:else if !all && filtered}
      <p>Loading the archive</p>
    {:else if !found.length}
      <p>Nothing matches. Try a shorter word.</p>
    {:else if all && shown >= found.length}
      <p>That is {found.length === 1 ? "the only one" : `all ${found.length.toLocaleString("en")}`}.</p>
    {:else}
      {#key `${shown} ${all !== undefined}`}
        <p {@attach end}>Loading more</p>
      {/key}
    {/if}
  </div>
</Side>

<Panel bind:this={panel} {broken} seedsOf={swarm && seedCounter(swarm)} />

<style>
  search {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px 14px;
  }

  input[type="search"] {
    box-sizing: border-box;
    flex: 1 1 230px;
    min-width: 0;
    height: 44px;
    padding: 0 13px;
    border: 1px solid #ffffff40;
    border-radius: 10px;
    background: #0005;
    color: inherit;
    font: inherit;
  }

  input::placeholder {
    color: var(--soft);
    opacity: 0.8;
  }

  fieldset {
    position: relative;
    display: flex;
    gap: 4px;
    margin: 0;
    padding: 0;
    border: 0;
  }

  label {
    display: flex;
    align-items: center;
    min-height: 32px;
    padding: 0 11px;
    border-radius: 8px;
    color: var(--soft);
    cursor: pointer;
  }

  label:hover {
    background: #ffffff14;
    color: var(--ink);
  }

  label:has(:checked) {
    background: #ffffff24;
    color: var(--gold);
  }

  label:has(:focus-visible) {
    outline: 2px solid var(--gold);
  }

  .wall {
    height: min(62vh, 480px);
    overflow-y: auto;
    border-radius: 10px 10px 0 0;
    scrollbar-width: thin;
    scrollbar-color: #ffffff45 transparent;
  }

  ul {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 6px;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  a {
    position: relative;
    isolation: isolate;
    display: block;
    aspect-ratio: 1;
    overflow: hidden;
    border-radius: 8px;
    background: #2a201b;
    color: var(--ink);
    text-decoration: none;
  }

  img {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: 50% 25%;
    opacity: 0;
    transition:
      opacity 0.25s,
      scale 0.25s;
  }

  img:global(.in) {
    opacity: 1;
  }

  /* Most previews have a grey background. This warms it to the glow, until the tile is pointed at. */
  a::before {
    content: "";
    position: absolute;
    inset: 0;
    z-index: 1;
    background: #d8b9a6;
    mix-blend-mode: multiply;
  }

  a::after {
    content: "";
    position: absolute;
    inset: 0;
    z-index: 3;
    border-radius: inherit;
    box-shadow: inset 0 0 0 1px #ffffff1f;
  }

  .name {
    position: absolute;
    inset: auto 0 0;
    z-index: 2;
    padding: 20px 7px 5px;
    background: linear-gradient(transparent, #000b 45%, #000d);
    font-size: 13px;
    line-height: 1.15;
    overflow-wrap: anywhere;
    opacity: 0;
    transition: opacity 0.15s;
  }

  .name span {
    display: -webkit-box;
    overflow: hidden;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 2;
    line-clamp: 2;
  }

  .bare .name {
    inset: 0;
    display: grid;
    place-content: center;
    padding: 8px;
    background: none;
    text-align: center;
    opacity: 1;
  }

  a:is(:hover, :focus-visible)::before {
    opacity: 0;
  }

  a:is(:hover, :focus-visible)::after {
    box-shadow: inset 0 0 0 2px var(--gold);
  }

  a:is(:hover, :focus-visible) img {
    scale: 1.06;
  }

  a:is(:hover, :focus-visible) .name {
    opacity: 1;
  }

  a:focus-visible {
    outline: none;
  }

  p {
    margin: 0;
    padding: 16px 0;
    color: var(--soft);
    text-align: center;
  }

  button {
    padding: 0;
    border: 0;
    background: none;
    color: var(--gold);
    font: inherit;
    text-decoration: underline;
    cursor: pointer;
  }

  @media (min-width: 1121px) {
    /* The page beside the wall has nowhere to scroll to. */
    .wall {
      flex: 1;
      height: auto;
      min-height: 0;
      overscroll-behavior: contain;
    }
  }

  @media (min-width: 1400px) {
    ul {
      grid-template-columns: repeat(auto-fill, minmax(98px, 1fr));
    }
  }

  /* The word goes where there is only room for the number. */
  @media (max-width: 1279px) {
    .noun {
      position: absolute;
      width: 1px;
      height: 1px;
      overflow: hidden;
      clip-path: inset(50%);
    }
  }

  /* Where nothing can be pointed at, the names stay up. */
  @media (hover: none) {
    .name {
      opacity: 1;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    img,
    .name {
      transition: none;
    }
  }
</style>
