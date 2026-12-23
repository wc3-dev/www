<script lang="ts">
import type { ComponentProps } from "svelte";
import PageLayout from "#docs/PageLayout.svelte";
import { page } from "$app/state";
import { patchMetadata, patchSections } from "../routes/patches";
import PatchReleaseCard from "./PatchReleaseCard.svelte";

let {
  fm,
  children: content,
}: Pick<ComponentProps<typeof PageLayout>, "fm" | "children"> = $props();
const version = $derived(page.url.pathname.split("/")[1]);
const release = $derived(patchMetadata[version]);
const categories = $derived(fm.anchors?.filter((anchor) => anchor.depth === 2) ?? []);
let category = $state<{ version: string; id: string }>();
const activeCategory = $derived(category?.version === version ? category.id : "");
let patchContent = $state<HTMLDivElement>();

$effect(() => {
  if (!patchContent) return;
  let heading = "";
  for (const element of patchContent.children) {
    if (element instanceof HTMLElement) {
      if (element.tagName === "H2") heading = element.id;
      element.hidden = Boolean(activeCategory && heading && activeCategory !== heading);
    }
  }
});
</script>

<PageLayout {fm} title="Warcraft III Patch Notes" home="/" notes sections={patchSections}>
  {#if release}
    <PatchReleaseCard {release} />
    {#if categories.length > 1}
      <div class="patch-categories" role="group" aria-label="Filter this patch by section">
        <button type="button" aria-pressed={!activeCategory} onclick={() => (category = undefined)}>All changes</button>
        {#each categories as section (section.id)}
          <button type="button" aria-pressed={section.id === activeCategory}
            onclick={() => (category = { version, id: section.id })}>{section.title}</button>
        {/each}
      </div>
    {/if}
    <div class="patch-content" bind:this={patchContent}>
      {@render content()}
    </div>
  {:else}
    {@render content()}
  {/if}
</PageLayout>

<style>
  .patch-categories {
    display: flex;
    flex-wrap: wrap;
    gap: .4rem;
    margin-bottom: 1.25rem;
  }

  .patch-categories button {
    padding: .3rem .6rem;
    border: 1px solid var(--line);
    border-radius: .35rem;
    background: var(--canvas);
    color: var(--text);
    font: inherit;
    font-size: .875rem;
    cursor: pointer;
  }

  .patch-categories button:hover { background: var(--surface); }
  .patch-categories button[aria-pressed="true"] { background: var(--ember); color: var(--gold); }
  .patch-content > :global([hidden]) { display: none; }
  .patch-content :global(.patch-heading-alias) { scroll-margin-top: calc(var(--header-height) + 1rem); }

  :global(.docs-sidebar:has(> .release-rail)) {
    overflow: visible;
  }

  :global(.release-rail) {
    max-height: calc(100dvh - var(--header-height) - 4rem);
    overflow-y: auto;
    overscroll-behavior-y: contain;
    scrollbar-width: thin;
  }

  :global(.release-nav-top) {
    position: sticky;
    top: 0;
    z-index: 1;
    border-radius: .5rem;
    background: #1f110dd9;
    backdrop-filter: blur(18px);
  }

  :global(.release-edition) {
    display: grid;
    gap: .25rem;
    padding: .5rem .65rem .75rem;
    color: var(--muted);
  }

  :global(.release-edition select) {
    min-width: 0;
    padding: .4rem .5rem;
    border: 1px solid var(--line);
    border-radius: .35rem;
    background: var(--surface);
    color: var(--text);
    font: inherit;
  }

  :global(.release-rail .docs-nav-section a) {
    position: relative;
    margin-inline-start: .7rem;
    border-inline-start: 1px solid var(--line);
    border-start-start-radius: 0;
    border-end-start-radius: 0;
  }

  :global(.release-rail .docs-nav-section a::before) {
    position: absolute;
    inset-inline-start: -.2rem;
    top: calc(50% - .19rem);
    width: .38rem;
    height: .38rem;
    border-radius: 50%;
    background: currentColor;
    content: "";
  }

  :global(.release-rail .release-date) {
    display: block;
    font-size: .75rem;
    opacity: .8;
  }

  :global(.patch-index) {
    display: grid;
    gap: 1.5rem;
    margin-top: 1.5rem;
  }

  :global(.prose .patch-index h2) {
    margin-top: 0;
    font-size: clamp(1rem, 1.8vw, 1.125rem);
  }

  @media (width > 52rem) {
    :global(.patch-index) { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  }

  :global(.patch-balance) {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 16rem), 1fr));
    gap: .75rem 1.5rem;
  }

  :global(.patch-balance h3) { margin-top: 0; }
  :global(.patch-balance-neutral),
  :global(.patch-balance-mixed),
  :global(.patch-balance-unmarked) { grid-column: 1 / -1; }
  :global(.patch-balance-buffs h3),
  :global(.patch-change-buff) { color: #a4d5a5; }
  :global(.patch-balance-nerfs h3),
  :global(.patch-change-nerf) { color: #f0a08d; }
  :global(.patch-balance-neutral h3),
  :global(.patch-change-neutral) { color: var(--gold); }
  :global(.patch-balance h3::before) {
    display: inline-block;
    width: 1em;
    margin-inline-end: .3em;
    text-align: center;
  }
  :global(.patch-balance-buffs h3::before) { content: "+" / ""; }
  :global(.patch-balance-nerfs h3::before) { content: "−" / ""; }
  :global(.patch-balance-neutral h3::before) { content: "●" / ""; font-size: .75em; }

  @media (max-width: 52rem) {
    :global(.release-rail) { max-height: min(52dvh, 23rem); }
  }
</style>
