<!-- What the archive's pages and the lobbies share: the homepage's glow, colours and type, the header with its links, and the footer. -->
<script lang="ts">
import type { Snippet } from "svelte";

interface Props {
  /** Which page this is, for its link in the header. */
  current: "archive" | "network" | "lobbies";
  children: Snippet;
}

let { current, children }: Props = $props();

const pages = [
  { id: "archive", href: "/archive", text: "Asset Archive" },
  { id: "network", href: "/archive/network", text: "Network Summary" },
  { id: "lobbies", href: "/lobbies", text: "Live Lobbies" },
  { id: "docs", href: "https://docs.wc3.dev", text: "Docs" },
];
</script>

<div class="archive">
  <header class="top">
    <div class="top-inner">
      <a class="brand" href="/"><img src="/wc3-dev-text.svg" alt="wc3.dev" /></a>
      <nav class="sites" aria-label="Site">
        {#each pages as { id, href, text }}
          <a {href} aria-current={current === id ? "page" : undefined}>{text}</a>
        {/each}
      </nav>
    </div>
  </header>

  {@render children()}

  <footer class="foot">Not affiliated with Blizzard Entertainment</footer>
</div>

<style>
  /* The homepage's plain side, in place of its game interface. */
  :global(html:has(.archive)) {
    background: #140e0b;
    font-family: "Source Sans 3", system-ui, sans-serif;
    font-size: 17px;
  }

  :global(html:has(.archive) body) {
    background: none;
  }

  .archive {
    --canvas: #140e0b;
    --surface: #231914;
    --sunken: #0f0a08;
    --line: #463429;
    --text: #f1e9dc;
    --muted: #cbbfaf;
    --gold: #f3c65a;
    --ember: #45201a;
    /* Green, gold, orange and red tell the states of the swarm apart, for the colour-blind too. */
    --green: #5bb58f;
    --orange: #e87d2e;
    --red: #e0568a;
    --header-height: 61px;
    display: flex;
    flex-direction: column;
    min-height: 100dvh;
    color: var(--text);
    line-height: 1.5;
  }

  /* The glow. */
  .archive::before {
    content: "";
    position: fixed;
    inset: -20% -10%;
    z-index: -1;
    background: radial-gradient(closest-side at 50% 35%, #a8290f5c, transparent);
  }

  .archive :global(:focus-visible) {
    outline: 2px solid var(--gold);
    outline-offset: 3px;
  }

  .top {
    position: sticky;
    top: 0;
    z-index: 10;
    border-bottom: 1px solid #ffffff1f;
    background: #1a100cd9;
    backdrop-filter: blur(18px) saturate(1.3);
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
    display: block;
  }

  .brand img {
    display: block;
    width: 7rem;
  }

  .sites {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.3rem;
    font-size: 0.95rem;
  }

  .sites a {
    padding: 0.45rem 0.7rem;
    border-radius: 0.35rem;
    color: var(--muted);
    text-decoration: none;
  }

  .sites a:hover {
    background: #ffffff12;
    color: var(--text);
  }

  .sites [aria-current] {
    background: var(--ember);
    color: var(--gold);
  }

  .foot {
    padding: 1.25rem;
    border-top: 1px solid #ffffff1f;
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
      padding-block: 0.8rem 0.5rem;
    }

    .sites {
      flex-wrap: nowrap;
      overflow-x: auto;
      font-size: 0.875rem;
      white-space: nowrap;
      scrollbar-width: none;
    }

    .sites a {
      padding-inline: 0.55rem;
    }
  }
</style>
