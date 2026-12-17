<script lang="ts">
import site from "virtual:sveltepress/site";
import type { Snippet } from "svelte";
import { page } from "$app/state";
import { projects } from "./nav";
import Search from "./Search.svelte";
import "virtual:uno.css";
import "./docs.css";
import "./prose.css";

let {
  fm,
  children,
  title,
  home,
  sections = [],
  notes = false,
}: {
  fm: {
    title?: string;
    description?: string;
    anchors?: { id: string; title: string; depth: number }[];
  };
  children: Snippet;
  title: string;
  home: string;
  sections?: { title: string; pages: { title: string; href: string; released?: string }[] }[];
  notes?: boolean;
} = $props();

const docs = $derived(notes ? "https://docs.wc3.dev" : "");
const releaseDateFormat = new Intl.DateTimeFormat("en-US", {
  dateStyle: "medium",
  timeZone: "UTC",
});
let menuOpen = $state(false);
let outlineOpen = $state(false);
let guideMenu = $state<HTMLElement>();
let editionOverride = $state<{ path: string; title: string }>();
const path = $derived(page.url.pathname);
const edition = $derived(
  editionOverride?.path === path
    ? editionOverride.title
    : (sections.find((section) => section.pages.some((link) => link.href === path))?.title ??
        sections[0]?.title),
);

$effect(() => {
  if (!notes || !edition || !guideMenu || (!menuOpen && !guideMenu.clientHeight)) return;
  const active = Array.from(
    guideMenu.querySelectorAll<HTMLAnchorElement>(".docs-nav-section:not([hidden]) a"),
  ).find((link) => link.pathname === path);
  if (!active) return;
  const rail = guideMenu.getBoundingClientRect();
  const item = active.getBoundingClientRect();
  const top =
    guideMenu.querySelector(".release-nav-top")?.getBoundingClientRect().bottom ?? rail.top;
  if (item.top < top || item.bottom > rail.bottom) {
    guideMenu.scrollTop += item.top - top - (rail.bottom - top - item.height) / 2;
  }
});
</script>

<svelte:head>
  <title>{fm.title} | {site.title}</title>
  {#if fm.description}<meta name="description" content={fm.description} />{/if}
</svelte:head>

<div class="docs">
  <a class="skip" href="#article">Skip to content</a>
  <header class="docs-header">
    <div class="header-inner">
      <a class="brand" href="https://wc3.dev/">WC3<span>.DEV</span></a>
      <nav class="project-links" aria-label="Documentation sites">
        {#each projects as project}
          <a href={docs + project.href} aria-current={project.href === home ? "true" : undefined}>{project.title}</a>
        {/each}
        <a href={notes ? "/" : "https://notes.wc3.dev/"} aria-current={notes ? "true" : undefined}>Patch Notes</a>
      </nav>
      <Search label={notes ? "Search patch notes" : "Search documentation"} />
    </div>
  </header>

  <div class="docs-layout">
    <aside class="docs-sidebar">
      <button class="nav-toggle" type="button" aria-expanded={menuOpen} aria-controls="guide-menu" onclick={() => (menuOpen = !menuOpen)}>{notes ? "Browse releases" : "Browse documentation"} <span aria-hidden="true">⌄</span></button>
      <nav id="guide-menu" bind:this={guideMenu} class:expanded={menuOpen} class:release-rail={notes} aria-label={notes ? "Patch releases" : "Documentation contents"}>
        <div class:release-nav-top={notes}>
          <a class="project-home" href={home} aria-current={path === home ? "page" : undefined}>{title}</a>
          {#if notes}
            <label class="release-edition">
              Edition
              <select value={edition} onchange={(event) => {
                editionOverride = { path, title: event.currentTarget.value };
                if (guideMenu) guideMenu.scrollTop = 0;
              }}>
                {#each sections as section}
                  <option>{section.title}</option>
                {/each}
              </select>
            </label>
          {/if}
        </div>
        {#each sections as section}
          <div class="docs-nav-section" hidden={notes && section.title !== edition}>
            {#if !notes}<h2>{section.title}</h2>{/if}
            {#each section.pages as link}
              <a href={link.href} aria-current={path === link.href ? "page" : undefined}>
                {link.title}
                {#if link.released}
                  <time class="release-date" datetime={link.released}>{releaseDateFormat.format(new Date(link.released))}</time>
                {/if}
              </a>
            {/each}
          </div>
        {/each}
        <a class="all-projects" href={docs + "/projects/"}>All projects <span aria-hidden="true">↗</span></a>
      </nav>
    </aside>

    {#if !notes && fm.anchors?.length}
      <aside class="docs-outline">
        <button class="nav-toggle" type="button" aria-expanded={outlineOpen} aria-controls="page-outline" onclick={() => (outlineOpen = !outlineOpen)}>On this page <span aria-hidden="true">⌄</span></button>
        <nav id="page-outline" class:expanded={outlineOpen} aria-label="On this page">
          <h2>On this page</h2>
          {#each fm.anchors as anchor}
            <a class:deep={anchor.depth === 3} href={'#' + anchor.id} onclick={() => (outlineOpen = false)}>{anchor.title}</a>
          {/each}
        </nav>
      </aside>
    {/if}

    <main class="doc-main" id="article" tabindex="-1">
      <article class="prose" data-pagefind-body>
        <header class="article-heading"><h1>{fm.title}</h1></header>
        {@render children()}
      </article>
    </main>
  </div>
  <footer class="docs-footer">Not affiliated with Blizzard Entertainment</footer>
</div>
