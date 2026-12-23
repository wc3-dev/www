<script lang="ts">
import { SiteSearch } from "./search.svelte.ts";

let { label }: { label: string } = $props();

const search = new SiteSearch(6);

function clear() {
  search.query = "";
}
</script>

<div class="search" role="search">
  <input
    type="search"
    placeholder={label}
    aria-label={label}
    bind:value={search.query}
    onkeydown={(event) => { if (event.key === "Escape") clear(); }}
  />

  {#if search.query.trim()}
    <div class="results">
      {#if search.status}<p class="status" role="status">{search.status}</p>{/if}
      {#if search.hits.length}
        <ul aria-label="Search results">
          {#each search.hits as hit}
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
    background: #0006;
    color: var(--text);
    border: 1px solid #ffffff40;
    border-radius: .6rem;
    font: inherit;
    font-size: .95rem;
  }
  input::placeholder { color: var(--muted); }

  .results {
    position: absolute;
    top: calc(100% + .4rem);
    right: 0;
    width: min(28rem, calc(100vw - 2rem));
    max-height: 65dvh;
    overflow: auto;
    border-radius: .75rem;
    border: 1px solid var(--line);
    background: #1c110d;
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
  span { display: block; color: var(--muted); font-size: .9rem; margin-top: .2rem; }
  span :global(mark) { color: var(--gold); background: transparent; }
  .status { padding: .7rem 1rem; color: var(--muted); font-size: .875rem; }
</style>
