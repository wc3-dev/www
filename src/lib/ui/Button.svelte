<!--
  The red menu button. With href it is a link, otherwise a button.
-->
<script lang="ts">
import type { Snippet } from "svelte";
import type { HTMLAnchorAttributes, HTMLButtonAttributes } from "svelte/elements";

let {
  href,
  children,
  ...rest
}: { href?: string; children: Snippet } & HTMLAnchorAttributes & HTMLButtonAttributes = $props();

let dragged = $state(false);
</script>

{#if href}
  <a
    class="button"
    class:dragged
    {href}
    {...rest as HTMLAnchorAttributes}
    ondragstart={(event) => {
      rest.ondragstart?.(event);
      dragged = !event.defaultPrevented;
    }}
    onpointerdown={(event) => {
      dragged = false;
      rest.onpointerdown?.(event);
    }}
    onkeydown={(event) => {
      dragged = false;
      rest.onkeydown?.(event);
    }}
  ><span>{@render children()}</span></a>
{:else}
  <button class="button" type="button" {...rest as HTMLButtonAttributes}>
    <span>{@render children()}</span>
  </button>
{/if}

<style>
  .button {
    appearance: none;
    position: relative;
    isolation: isolate;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 160px;
    height: 30px;
    padding: 2px 16px 0;
    border: 0;
    background: none;
    color: #fff;
    font: inherit;
    font-size: 0.95rem;
    text-decoration: none;
    text-shadow: 1px 1px 0 #000;
    cursor: pointer;
    user-select: none;
    touch-action: manipulation;
    -webkit-tap-highlight-color: transparent;
  }

  /* The rim, recess and red face share the same clipped corners. */
  .button::before,
  .button::after,
  .button > span::before {
    content: "";
    position: absolute;
    pointer-events: none;
    clip-path: polygon(
      var(--cut) 0,
      calc(100% - var(--cut)) 0,
      100% var(--cut),
      100% calc(100% - var(--cut)),
      calc(100% - var(--cut)) 100%,
      var(--cut) 100%,
      0 calc(100% - var(--cut)),
      0 var(--cut)
    );
  }

  .button::before {
    --cut: 4.5px;
    inset: 3px 3px 1px;
    z-index: -3;
    background:
      linear-gradient(90deg, #494547, transparent 6%, transparent 94%, #948e91),
      linear-gradient(#797779, #535053 26%, #423f41 82%, #39383a);
  }

  .button::after {
    --cut: 3.9px;
    inset: 4.5px 4.5px 2.5px;
    z-index: -2;
    background: #090506;
  }

  .button > span::before {
    --cut: 3.1px;
    inset: 5.5px 6px 3.5px;
    z-index: -1;
    background:
      var(--shine, none),
      linear-gradient(90deg, #21000077, transparent 9% 91%, #25000050),
      repeating-linear-gradient(175deg, #ff917006 0 1px, transparent 2px 6px),
      repeating-linear-gradient(34deg, #3b000010 0 2px, transparent 4px 11px),
      linear-gradient(#450100 0, #6b0201 9%, #510000 16%, #640202 35%, #660404 53%, #540000 87%, #310000);
    box-shadow: inset 1px 0 #450201, inset -1px 0 #9c0a08, inset -3px 0 #80050077, inset 0 -1px #370000;
  }

  .button:is(:hover, :focus-visible, [aria-current="page"]) {
    --shine: radial-gradient(ellipse 66% 64% at 50% 50%, #fc24004d 10%, #eb19003d 50%, transparent 100%);
  }

  .button:focus-visible {
    outline: 1px solid #ffd36d;
    outline-offset: 1px;
  }

  /* A dragged link can retain :active. Only sink the face and label during a normal press. */
  .button:active:not(.dragged) {
    padding: 4px 15px 0 17px;
  }

  .button:active:not(.dragged) > span::before {
    inset: 8px 6px 2.375px;
    background: var(--shine, none), linear-gradient(#290000, #520000 10%, #380000 20%, #4b0000 58%, #510000 74%, #260000);
    box-shadow: inset 2px 0 3px #160000, inset -3px 0 2px #160000, inset 0 1px #330000;
  }
</style>
