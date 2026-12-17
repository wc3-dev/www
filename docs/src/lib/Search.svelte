<script lang="ts">
type Hit = { url: string; title: string; excerpt: string };
type Result = {
  data: () => Promise<{ url: string; excerpt: string; meta: { title: string } }>;
};

let { label }: { label: string } = $props();

let query = $state("");
let hits = $state<Hit[]>([]);
let status = $state("");
let request = 0;

function clear() {
  request++;
  query = "";
  hits = [];
  status = "";
}

async function search() {
  const id = ++request;
  const term = query.trim();
  hits = [];
  status = "";
  if (!term) return;

  status = "Searching…";
  try {
    const engine = await import(/* @vite-ignore */ `${location.origin}/pagefind/pagefind.js`);
    const found = await engine.debouncedSearch(term);
    if (id !== request || !found) return;

    const results = await Promise.all(
      found.results.slice(0, 6).map(async (result: Result) => {
        const { url, meta, excerpt } = await result.data();
        return { url, title: meta.title, excerpt };
      }),
    );
    if (id !== request) return;
    hits = results;
    status = results.length ? "" : "No results found.";
  } catch {
    if (id === request) status = "Search is temporarily unavailable.";
  }
}
</script>

<div class="search" role="search">
  <input
    type="search"
    placeholder={label}
    aria-label={label}
    bind:value={query}
    oninput={search}
    onkeydown={(event) => { if (event.key === "Escape") clear(); }}
  />

  {#if query.trim()}
    <div class="results">
      {#if status}<p class="status" role="status">{status}</p>{/if}
      {#if hits.length}
        <ul aria-label="Search results">
          {#each hits as hit}
            <li>
              <a href={hit.url} onclick={clear}>
                <strong>{hit.title}</strong>
                <span>{@html hit.excerpt}</span>
              </a>
            </li>
          {/each}
        </ul>
      {/if}
    </div>
  {/if}
</div>

<style>
  .search { position: relative; min-width: 0; }
  input {
    width: 100%;
    padding: .5rem .75rem;
    background: var(--surface);
    color: var(--text);
    border: 1px solid var(--line);
    border-radius: .4rem;
    font: inherit;
    font-size: .875rem;
  }
  input::placeholder { color: var(--muted); }

  .results {
    position: absolute;
    top: calc(100% + .4rem);
    right: 0;
    width: min(28rem, calc(100vw - 2rem));
    max-height: 65dvh;
    overflow: auto;
    border-radius: .5rem;
    border: 1px solid var(--line);
    background: var(--surface);
    box-shadow: 0 .75rem 2rem #0008;
  }
  ul { margin: 0; padding: .4rem; list-style: none; }
  li + li { border-top: 1px solid var(--line); }
  a {
    display: block;
    padding: .7rem;
    color: var(--gold);
    text-decoration: none;
  }
  a:hover, a:focus-visible { background: var(--ember); }
  span { display: block; color: var(--muted); font-size: .825rem; margin-top: .2rem; }
  span :global(mark) { color: var(--gold); background: transparent; }
  .status { padding: .7rem 1rem; color: var(--muted); font-size: .875rem; }
</style>
