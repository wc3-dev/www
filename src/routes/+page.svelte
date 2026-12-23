<!--
  The homepage: the game's menu on a band of smoked glass from edge to edge, with the open lobbies on its left and the
  asset archive on its right. The sides are plain web design and take only the red buttons from the game. The side
  that is pointed at brightens. Behind the glass is the stone in a wide
  glow, red in the middle and pale in the corners.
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
    position: relative;
    isolation: isolate;
    overflow: clip;
    display: flex;
    flex-direction: column;
    min-height: 100dvh;
  }

  /* The stone in the glow. A light laid over the stone would hide its grain, so the stone is shaded and then brightened. */
  .page::before {
    --middle: farthest-corner at 50% calc(50% - 40px);
    content: "";
    position: fixed;
    inset: 0;
    z-index: -1;
    background:
      radial-gradient(var(--middle), rgb(97 10 4), rgb(92 37 22), rgb(76 72 66)),
      radial-gradient(var(--middle), rgb(255 208 175), rgb(189 158 128), rgb(112 108 104)),
      #342f2a url("/ui/rock.jpg");
    background-blend-mode: color-dodge, multiply, normal;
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
  }
</style>
