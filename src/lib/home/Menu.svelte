<!--
  The game's menu, with menus inside it: a button may open another set in the same frame, and Back or Escape returns.
  Those buttons are links to the page the set is about, for when they are opened in a new tab or without scripts.
-->
<script lang="ts">
import { tick } from "svelte";
import Button from "#lib/ui/Button.svelte";
import Footman from "#lib/ui/Footman.svelte";
import Frame from "#lib/ui/Frame.svelte";
import Grunt from "#lib/ui/Grunt.svelte";

interface Item {
  text: string;
  href?: string;
  /** The set it opens. */
  opens?: string;
  /** What it copies. */
  copies?: string;
}

const docs = "https://docs.wc3.dev";
const github = "https://github.com/wc3-dev";
const top = "modding tools";

/** Each set by its name, which the frame shows, in groups. */
const menus: Record<string, Item[][]> = {
  [top]: [
    [
      { text: "Moonwell", href: `${docs}/moonwell/`, opens: "moonwell" },
      { text: "Moonwell Editor", href: `${docs}/moonwell-editor/`, opens: "moonwell editor" },
    ],
    [{ text: "Documentation", href: docs, opens: "documentation" }],
    [{ text: "GitHub", href: github }],
  ],
  moonwell: [
    [
      { text: "Make Your First Map", href: `${docs}/moonwell/getting-started/` },
      { text: "Install", href: `${docs}/moonwell/getting-started/#installation`, opens: "install" },
      { text: "Guides", href: `${docs}/moonwell/`, opens: "guides" },
      { text: "Source Code", href: `${github}/moonwell` },
    ],
  ],
  install: [
    [
      { text: "Copy Install Command", copies: "dotnet tool install --global Moonwell.Cli" },
      { text: "Requirements", href: `${docs}/moonwell/getting-started/#prerequisites` },
    ],
  ],
  guides: [
    [
      { text: "Objects", href: `${docs}/moonwell/objects/` },
      { text: "Components", href: `${docs}/moonwell/components-and-reactions/` },
      { text: "Abilities & Buffs", href: `${docs}/moonwell/abilities-buffs-and-timers/` },
      { text: "Multiplayer", href: `${docs}/moonwell/multiplayer/` },
    ],
  ],
  "moonwell editor": [
    [
      { text: "Documentation", href: `${docs}/moonwell-editor/` },
      { text: "Source Code", href: `${github}/moonwell-editor` },
    ],
  ],
  documentation: [
    [
      { text: "Moonwell", href: `${docs}/moonwell/` },
      { text: "Moonwell Editor", href: `${docs}/moonwell-editor/` },
      { text: "MirrorImaged", href: `${docs}/mirror-imaged/` },
    ],
  ],
};

/** The sets opened on the way to the one shown, which is the last. */
let trail = $state([top]);
let name = $derived(trail[trail.length - 1]);
let copied = $state<"Copied" | "Could Not Copy">();
let nav = $state<HTMLElement>();

async function show(next: string[], focus: string) {
  trail = next;
  copied = undefined;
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
function escape(event: KeyboardEvent) {
  if (event.key === "Escape" && !(event.target instanceof HTMLInputElement)) back();
}

async function copy(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    copied = "Copied";
  } catch {
    copied = "Could Not Copy";
  }
}
</script>

<svelte:window onkeydown={escape} />

<div class="menu">
  <Footman />
  <Frame variant="silver" subtitle={name}>
    {#snippet title()}
      <img class="wordmark" src="/wc3-dev-text.svg" width="128" height="40" alt="WC3.DEV" />
    {/snippet}
    <nav aria-label="Main menu" bind:this={nav}>
      {#key name}
        {#each menus[name] as group}
          <div>
            {#each group as { text, href, opens, copies }}
              {#if copies}
                <Button onclick={() => copy(copies)}>
                  <span aria-live="polite">{copied ?? text}</span>
                </Button>
              {:else if opens}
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
  </Frame>
  <Grunt />
</div>

<style>
  .menu {
    position: relative;
    z-index: 2;
    width: 288px;
    zoom: 1.25;
  }

  nav {
    display: flex;
    flex-direction: column;
    gap: 20px;
    /* The height of the first set, so that the frame stays as it is. */
    min-height: 168px;
  }

  nav > div {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  .back {
    margin-top: auto;
  }

  .wordmark {
    /* Keep the plate aligned with the figures on either side despite the SVG's transparent margins. */
    width: 8rem;
    max-width: none;
    height: auto;
    margin-inline: -0.5rem;
    translate: 0 -1px;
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
