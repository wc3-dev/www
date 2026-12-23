<!-- What the archive's pages and the lobbies share: the docs site's colours and type, the header with its links, and the footer. -->
<script lang="ts">
import type { Snippet } from "svelte";

interface Props {
  /** Which page this is, for its link in the header. */
  current: "archive" | "network" | "lobbies";
  children: Snippet;
}

let { current, children }: Props = $props();

// The header links to the pages of the same part of the site.
const parts = [
  {
    name: "Asset archive",
    pages: [
      { id: "archive", href: "/archive", text: "Asset Archive" },
      { id: "network", href: "/archive/network", text: "Network Summary" },
    ],
  },
  { name: "Lobbies", pages: [{ id: "lobbies", href: "/lobbies", text: "Live Lobbies" }] },
];
let part = $derived(parts.find(({ pages }) => pages.some(({ id }) => id === current)) ?? parts[0]);
</script>

<div class="archive">
  <header class="top">
    <div class="top-inner">
      <a class="brand" href="/">WC3<span>.DEV</span></a>
      <nav class="sites" aria-label={part.name}>
        {#each part.pages as { id, href, text }}
          <a {href} aria-current={current === id ? "page" : undefined}>{text}</a>
        {/each}
      </nav>
    </div>
  </header>

  {@render children()}

  <footer class="foot">Not affiliated with Blizzard Entertainment</footer>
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
    grid-template-columns: auto minmax(0, 1fr);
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

  .foot {
    padding: 1.25rem;
    border-top: 1px solid var(--line);
    color: var(--muted);
    font-size: 0.8rem;
    text-align: center;
  }

  @media (max-width: 52rem) {
    .top {
      position: static;
    }

    .top-inner {
      grid-template-columns: minmax(0, 1fr);
      gap: 0.45rem;
      width: calc(100% - 2rem);
      padding-block: 0.8rem;
    }
  }
</style>
