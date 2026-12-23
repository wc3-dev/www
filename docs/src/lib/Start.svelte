<!-- The start page of a project: its search, with the pages it finds in place of the page's own text. -->
<script lang="ts">
import type { Snippet } from "svelte";
import Ask from "#lib/finder/Ask.svelte";
import { SiteSearch } from "./search.svelte.ts";

let {
  title,
  suggestions,
  children,
}: { title: string; suggestions: { title: string; href: string }[]; children: Snippet } = $props();

const search = new SiteSearch(12);
const searching = $derived(Boolean(search.query.trim()));
</script>

<Ask title="{title} Docs" placeholder="Search the documentation" label="Search the documentation" bind:value={search.query}>
  {#each suggestions as suggestion}
    <li><a href={suggestion.href}>{suggestion.title}</a></li>
  {/each}
</Ask>

{#if searching}
  <p class="status" role="status">{search.status}</p>
  <ul class="hits" aria-label="Search results">
    {#each search.hits as hit (hit.url)}
      <li>
        <a class="hit" href={hit.url}>
          <strong>{hit.title}</strong>
          <span>{@html hit.excerpt}</span>
        </a>
        {#if hit.parts.length}
          <ul class="parts" aria-label="In {hit.title}">
            {#each hit.parts as part (part.url)}<li><a href={part.url}>{part.title}</a></li>{/each}
          </ul>
        {/if}
      </li>
    {/each}
  </ul>
{/if}
<div hidden={searching}>{@render children()}</div>

<style>
  .hits, .parts { margin: 0; padding: 0; list-style: none; }
  .hits { max-width: 50rem; margin: auto; }
  .hits > li { padding-block: .6rem; border-bottom: 1px solid #ffffff1f; }
  .hit { display: block; padding: .5rem .75rem; border-radius: .6rem; color: var(--text); text-decoration: none; }
  .hit:hover { background: #ffffff12; }
  .hit strong { display: block; font-size: 1.15rem; font-weight: 600; }
  .hit span { color: var(--muted); }
  .hit span :global(mark) { background: none; color: var(--gold); }
  .parts { display: flex; flex-wrap: wrap; gap: .4rem; padding: .1rem .75rem .4rem; }
  .parts a { display: block; padding: .25rem .7rem; border-radius: .5rem; background: #ffffff12; color: var(--muted); text-decoration: none; }
  .parts a:hover { background: #ffffff24; color: var(--text); }
  .status { margin: 0; text-align: center; color: var(--muted); }
</style>
