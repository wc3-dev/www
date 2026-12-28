<!--
  The site's menu under its name, with menus inside it: a button may open another set in its place, and Back or Escape
  returns.
  Those buttons are links to the page the set is about, for when they are opened in a new tab or without scripts.
-->
<script lang="ts">
import { tick } from "svelte";
import Button from "#lib/ui/Button.svelte";

interface Item {
  text: string;
  href?: string;
  /** The set it opens. */
  opens?: string;
}

const docs = "https://docs.wc3.dev";
const github = "https://github.com/wc3-dev";
const top = "main menu";

/** Each set by its name, which screen readers are told, in groups. */
const menus: Record<string, Item[][]> = {
  [top]: [
    [
      { text: "Moonwell Editor", href: `${docs}/moonwell-editor/`, opens: "moonwell editor" },
      { text: "MirrorImaged", href: `${docs}/mirror-imaged/`, opens: "mirrorimaged" },
    ],
    [{ text: "Documentation", href: docs, opens: "documentation" }],
    [{ text: "GitHub", href: github }],
  ],
  "moonwell editor": [
    [
      { text: "Documentation", href: `${docs}/moonwell-editor/` },
      { text: "Source Code", href: `${github}/moonwell-editor` },
    ],
  ],
  mirrorimaged: [
    [
      { text: "Documentation", href: `${docs}/mirror-imaged/` },
      { text: "Source Code", href: `${github}/MirrorImaged` },
    ],
  ],
  documentation: [
    [
      { text: "Moonwell Editor", href: `${docs}/moonwell-editor/` },
      { text: "MirrorImaged", href: `${docs}/mirror-imaged/` },
    ],
  ],
};

/** The sets opened on the way to the one shown, which is the last. */
let trail = $state([top]);
let name = $derived(trail[trail.length - 1]);
let nav = $state<HTMLElement>();

async function show(next: string[], focus: string) {
  trail = next;
  await tick();
  nav?.querySelector<HTMLElement>(focus)?.focus({ focusVisible: false } as FocusOptions);
}

function open(event: MouseEvent, set: string) {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  show([...trail, set], ".button");
}

/** Goes back to the button that opened this set. */
function back() {
  if (trail.length > 1) show(trail.slice(0, -1), `[data-opens="${name}"]`);
}

// In a field, Escape clears what was typed.
function onkeydown(event: KeyboardEvent) {
  if (event.key === "Escape" && !(event.target instanceof HTMLInputElement)) back();
}
</script>

<svelte:window {onkeydown} />

<div class="menu">
  <div class="brand">
    <img class="mark" src="/wc3-dev.svg" width="48" height="48" alt="" />
    <img class="wordmark" src="/wc3-dev-text.svg" width="192" height="59" alt="WC3.DEV" />
  </div>
  <nav aria-label={name} bind:this={nav}>
    {#key name}
      {#each menus[name] as group}
        <div>
          {#each group as { text, href, opens }}
            {#if opens}
              <Button {href} data-opens={opens} onclick={(event: MouseEvent) => open(event, opens)}>
                {text}
              </Button>
            {:else}
              <Button {href}>{text}</Button>
            {/if}
          {/each}
        </div>
      {/each}
      {#if trail.length > 1}
        <div class="back"><Button onclick={back}>Back</Button></div>
      {/if}
    {/key}
  </nav>
</div>

<style>
  .menu {
    position: relative;
    z-index: 2;
    display: grid;
    justify-items: center;
    gap: 22px;
    box-sizing: border-box;
    width: 288px;
    padding: 0 32px;
    zoom: 1.25;
  }

  nav {
    display: flex;
    flex-direction: column;
    gap: 20px;
    width: 100%;
    /* The height of the tallest set, so that the name stays where it is. */
    min-height: 164px;
  }

  nav > div {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  .back {
    margin-top: auto;
  }

  .brand {
    display: flex;
    align-items: center;
    gap: 4px;
    width: 100%;
  }

  .mark {
    flex: none;
    width: 3rem;
    height: auto;
  }

  .wordmark {
    flex: 1;
    min-width: 0;
    height: auto;
  }

  @media (min-width: 1121px) {
    .menu {
      zoom: 1.45;
    }
  }

  @media (max-width: 430px) {
    .menu {
      zoom: 1.15;
    }
  }
</style>
