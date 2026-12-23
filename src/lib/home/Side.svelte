<!-- One side of the homepage's band: a heading with how many there are and a red button to the whole page of them. -->
<script lang="ts">
import type { Snippet } from "svelte";
import Button from "#lib/ui/Button.svelte";

interface Props {
  at: "left" | "right";
  title: string;
  /** Where the button leads. */
  href: string;
  count: Snippet;
  children: Snippet;
}

let { at, title, href, count, children }: Props = $props();
const id = $props.id();
</script>

<section class="side {at}" aria-labelledby={id}>
  <header>
    <h2 {id}>{title}</h2>
    <p>{@render count()}</p>
    <Button {href}>View All<span class="sr-only"> {title}</span></Button>
  </header>
  {@render children()}
</section>

<style>
  .side {
    --ink: #f1e9dc;
    --soft: #d0c5b6;
    --gold: #f3c65a;
    --line: #ffffff1c;
    box-sizing: border-box;
    position: relative;
    display: flex;
    flex-direction: column;
    gap: 12px;
    min-width: 0;
    padding: 24px;
    border-radius: 18px;
    background: var(--pane);
    backdrop-filter: var(--blur);
    box-shadow:
      inset 0 1px var(--edge),
      inset 0 0 0 1px #ffffff17;
    color: var(--ink);
    font: 16px / 1.35 "Source Sans 3", system-ui, sans-serif;
  }

  .side :global(:focus-visible) {
    outline: 2px solid var(--gold);
    outline-offset: 2px;
  }

  header {
    display: flex;
    align-items: center;
    gap: 10px;
  }

  h2 {
    margin: 0;
    font-size: 30px;
    font-weight: 600;
    line-height: 1.1;
  }

  header p {
    margin: 0 auto 0 0;
    padding-top: 7px;
    color: var(--soft);
    white-space: nowrap;
  }

  header :global(.button) {
    flex: none;
    width: 116px;
    min-width: 0;
    height: 38px;
    font: 16px "Friz Quadrata", serif;
    white-space: nowrap;
  }

  @media (min-width: 1121px) {
    .side {
      z-index: 1;
      height: var(--band);
      border-radius: 0;
      background: none;
      backdrop-filter: none;
      box-shadow: none;
      filter: brightness(0.8);
      transition: filter 0.28s;
    }

    .left {
      align-items: flex-end;
      padding-right: 58px;
    }

    /* The archive runs on to the bottom of the glass. */
    .right {
      padding: 24px 40px 1px 58px;
    }

    .side > :global(*) {
      box-sizing: border-box;
      width: min(var(--width, 300px), 100%);
      transition: transform 0.28s cubic-bezier(0.2, 0.8, 0.3, 1);
    }

    .right > :global(*) {
      --width: 540px;
    }

    /* The light on the side that steps forward. */
    .side::before {
      content: "";
      position: absolute;
      z-index: -1;
      inset: 0;
      opacity: 0;
      background: linear-gradient(90deg, transparent, #ffffff17 45% 55%, transparent);
      transition: opacity 0.28s;
    }

    .side:is(:hover, :focus-within) {
      filter: none;
    }

    .side:is(:hover, :focus-within)::before {
      opacity: 1;
    }

    .left:is(:hover, :focus-within) > :global(*) {
      transform: translateX(-26px);
    }

    .right:is(:hover, :focus-within) > :global(*) {
      transform: translateX(14px);
    }
  }

  @media (min-width: 1121px) and (max-width: 1279px) {
    h2 {
      font-size: 26px;
    }

    header :global(.button) {
      width: 96px;
      height: 34px;
      padding-inline: 0;
      font-size: 15px;
    }

    .left:is(:hover, :focus-within) > :global(*) {
      transform: translateX(-14px);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .side,
    .side::before,
    .side > :global(*) {
      transition: none;
    }
  }
</style>
