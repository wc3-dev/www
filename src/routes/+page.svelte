<!--
  The homepage: the game's menu on a band of smoked glass from edge to edge, with the open lobbies on its left and the
  asset archive on its right. The sides are plain web design and take only the red buttons from the game. The side
  that is pointed at steps forward, and the glow behind the glass follows it.
-->
<script lang="ts">
import Archive from "#lib/home/Archive.svelte";
import Lobbies from "#lib/home/Lobbies.svelte";
import Menu from "#lib/home/Menu.svelte";
import ActionBar from "#lib/ui/ActionBar.svelte";
import type { PageProps } from "./$types";

let { data }: PageProps = $props();
</script>

<svelte:head>
  <title>wc3.dev</title>
  <link rel="icon" type="image/svg+xml" href="/wc3-dev.svg" />
  <meta
    name="description"
    content="Open source tools for Warcraft III modding, an archive of models, textures and icons, and the custom games open right now."
  />
</svelte:head>

<div class="page">
  <main>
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
    --shift: 0px;
    position: relative;
    isolation: isolate;
    overflow: clip;
    display: flex;
    flex-direction: column;
    min-height: 100dvh;
  }

  /* The glow. */
  .page::before {
    content: "";
    position: absolute;
    z-index: -1;
    left: 50%;
    top: 50%;
    width: 1240px;
    height: 840px;
    margin: -460px -620px;
    background: radial-gradient(closest-side, #a8290f80, transparent);
    transform: translateX(var(--shift));
    transition: transform 0.6s cubic-bezier(0.2, 0.8, 0.3, 1);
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

    main > :global(.left) {
      grid-column: 1;
    }

    main > :global(.menu) {
      grid-column: 2;
    }

    main > :global(.right) {
      grid-column: 3;
    }

    .page:has(:global(.left:focus-within)),
    .page:has(:global(.left:hover)) {
      --shift: -330px;
    }

    .page:has(:global(.right:focus-within)):not(:has(:global(.left:hover))),
    .page:has(:global(.right:hover)) {
      --shift: 330px;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .page::before {
      transition: none;
    }
  }
</style>
