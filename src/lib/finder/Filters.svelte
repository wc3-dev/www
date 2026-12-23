<!-- The bar of glass with a page's filters: choices as fieldsets of labels, and selects in an element with the class "selects". -->
<script lang="ts">
import type { Snippet } from "svelte";

let { children }: { children: Snippet } = $props();
</script>

<div class="filters">{@render children()}</div>

<style>
  .filters {
    position: sticky;
    top: calc(var(--header-height) + 0.5rem);
    z-index: 5;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 0.5rem 1rem;
    padding: 0.5rem;
    border-radius: 0.9rem;
    background: #231713e0;
    box-shadow:
      inset 0 1px #ffffff30,
      inset 0 0 0 1px #ffffff14;
    backdrop-filter: blur(18px) saturate(1.3);
  }

  .filters :global(fieldset) {
    position: relative;
    display: flex;
    flex-wrap: wrap;
    gap: 0.25rem;
    margin: 0;
    padding: 0;
    border: 0;
  }

  .filters :global(label) {
    display: flex;
    align-items: baseline;
    gap: 0.4rem;
    padding: 0.4rem 0.75rem;
    border-radius: 0.5rem;
    color: var(--muted);
    cursor: pointer;
  }

  .filters :global(label:hover) {
    background: #ffffff14;
    color: var(--text);
  }

  .filters :global(label:has(:checked)) {
    background: #ffffff24;
    color: var(--gold);
  }

  .filters :global(label:has(:focus-visible)) {
    outline: 2px solid var(--gold);
  }

  .filters :global(.selects) {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
  }

  .filters :global(select) {
    max-width: 13rem;
    height: 2.4rem;
    padding: 0 0.6rem;
    border: 1px solid #ffffff33;
    border-radius: 0.5rem;
    background: #1a110d;
    color: var(--text);
    font: inherit;
    font-size: 0.9rem;
  }

  .filters :global(small) {
    font-size: 0.8rem;
    font-variant-numeric: tabular-nums;
    opacity: 0.8;
  }

  @media (max-width: 52rem) {
    .filters {
      position: static;
    }

    .filters :global(label) {
      gap: 0.3rem;
      padding-inline: 0.5rem;
    }

    .filters :global(fieldset) {
      gap: 0;
    }

    .filters :global(.selects) {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(6rem, 1fr));
      width: 100%;
    }

    .filters :global(select) {
      width: 100%;
      padding-inline: 0.25rem;
      font-size: 0.8rem;
    }
  }
</style>
