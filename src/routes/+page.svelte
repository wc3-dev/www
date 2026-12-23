<!--
  The homepage: the game's menu on a band of smoked glass from edge to edge, with the open lobbies on its left and the
  asset archive on its right. The sides are plain web design and take only the red buttons from the game. The side
  that is pointed at brightens. A red glow behind the glass and a pale light on it follow the pointer from side to side.
-->
<script lang="ts">
import Archive from "#lib/home/Archive.svelte";
import Lobbies from "#lib/home/Lobbies.svelte";
import Menu from "#lib/home/Menu.svelte";
import ActionBar from "#lib/ui/ActionBar.svelte";
import type { PageProps } from "./$types";

let { data }: PageProps = $props();

/** Where the glow and the light are: 0 in the middle, -1 and 1 at the most to the left and to the right. */
let at = $state(0);

// At the most the light is in the middle of a side: a quarter of the page and of the menu's width from the page's.
function follow(event: PointerEvent) {
  if (event.pointerType === "touch") return;
  const width = document.documentElement.clientWidth;
  at = Math.min(1, Math.max(-1, (event.clientX - width / 2) / ((width + 418) / 4)));
}

// The keyboard moves them to the side it enters.
function onkeyup(event: KeyboardEvent) {
  if (event.key !== "Tab") return;
  const focused = document.activeElement;
  at = focused?.closest(".left") ? -1 : focused?.closest(".right") ? 1 : 0;
}
</script>

<svelte:head>
  <title>wc3.dev</title>
  <link rel="icon" type="image/svg+xml" href="/wc3-dev.svg" />
  <meta
    name="description"
    content="Open source tools for Warcraft III modding, an archive of models, textures and icons, and the custom games open right now."
  />
</svelte:head>

<svelte:window onpointermove={follow} {onkeyup} />
<svelte:body onpointerleave={() => (at = 0)} />

<div class="page">
  <div class="glow" style:--at={at}></div>
  <main>
    <div class="light" style:--at={at}></div>
    <h1 class="sr-only">wc3.dev</h1>
    <Lobbies />
    <Menu />
    <Archive newest={data.newest} />
  </main>

  <ActionBar>Not affiliated with Blizzard Entertainment</ActionBar>
</div>

<style>
  .page {
    --pane: #1c0f0a8c;
    --edge: #ffffff38;
    --blur: blur(18px) saturate(1.3);
    position: relative;
    isolation: isolate;
    overflow: clip;
    display: flex;
    flex-direction: column;
    min-height: 100dvh;
  }

  .glow {
    position: absolute;
    z-index: -1;
    left: 50%;
    top: 50%;
    width: 1240px;
    height: 840px;
    margin: -460px -620px;
    background: radial-gradient(closest-side, #a8290f80, transparent);
  }

  .light {
    display: none;
  }

  main {
    flex: 1;
    display: grid;
    gap: 28px;
    align-content: start;
    justify-content: center;
    grid-template-columns: minmax(0, 420px);
    padding: 52px 16px 32px;
  }

  /* On a narrow screen the menu comes first and the sides are panes of their own below it. */
  main > :global(.menu) {
    order: -1;
    justify-self: center;
  }

  @media (min-width: 1121px) {
    main {
      --band: 540px;
      grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
      gap: 0;
      align-content: center;
      align-items: center;
      padding: 40px 0 24px;
    }

    main > :global(*) {
      grid-row: 1;
    }

    main > :global(.menu) {
      order: 0;
    }

    /* The glass. */
    main::before {
      content: "";
      grid-area: 1 / 1 / 2 / -1;
      height: var(--band);
      background: var(--pane);
      backdrop-filter: var(--blur);
      box-shadow:
        inset 0 1px var(--edge),
        inset 0 -1px #ffffff1c;
    }

    .glow,
    .light {
      transition: translate 0.45s cubic-bezier(0.2, 0.8, 0.3, 1);
    }

    .glow {
      translate: calc(var(--at) * 330px);
    }

    /* As wide as a side. The menu between them is 418px wide. */
    .light {
      grid-column: 1 / -1;
      justify-self: center;
      display: block;
      width: calc(50% - 209px);
      height: var(--band);
      background: linear-gradient(90deg, transparent, #ffffff17 45% 55%, transparent);
      translate: calc(var(--at) * (50% + 209px));
      pointer-events: none;
    }

    main > :global(.left) {
      grid-column: 1;
    }

    main > :global(.menu) {
      grid-column: 2;
    }

    main > :global(.right) {
      grid-column: 3;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .glow,
    .light {
      translate: none;
    }
  }
</style>
