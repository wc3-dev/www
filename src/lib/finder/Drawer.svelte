<!-- The panel at the right that shows one thing of a list in full. -->
<script lang="ts">
import type { Snippet } from "svelte";

interface Props {
  /** The name of what is shown. */
  title?: string;
  onclose?: () => void;
  children: Snippet;
}

let { title, onclose, children }: Props = $props();
let dialog = $state<HTMLDialogElement>();
const id = $props.id();

export function show() {
  if (!dialog?.open) dialog?.showModal();
}

export function close() {
  dialog?.close();
}

// Where the browser has no closedby, a press and release outside the dialog closes it.
let pressedOutside = false;
function outside(event: PointerEvent): boolean {
  if (!dialog || "closedBy" in HTMLDialogElement.prototype) return false;
  const box = dialog.getBoundingClientRect();
  return (
    event.clientX < box.left ||
    event.clientX > box.right ||
    event.clientY < box.top ||
    event.clientY > box.bottom
  );
}
</script>

<dialog
  class="plain"
  bind:this={dialog}
  aria-labelledby={id}
  {onclose}
  onpointerdown={(event) => (pressedOutside = outside(event))}
  onpointerup={(event) => pressedOutside && outside(event) && dialog?.close()}
  {...{ closedby: "any" }}
>
  <header>
    <h1 {id}>{title}</h1>
    <form method="dialog">
      <button class="close" aria-label="Close">×</button>
    </form>
  </header>
  {@render children()}
</dialog>

<style>
  /* The details stand at the right, so that the results stay in view beside them. */
  dialog {
    box-sizing: border-box;
    width: min(100vw, 30rem);
    max-width: none;
    height: 100dvh;
    max-height: none;
    margin: 0 0 0 auto;
    padding: 1.4rem;
    border: 0;
    background: #211510f2;
    color: var(--text);
    box-shadow:
      inset 1px 0 #ffffff26,
      -1rem 0 3rem #0009;
    backdrop-filter: blur(18px) saturate(1.3);
    scrollbar-width: thin;
  }

  dialog[open] {
    display: flex;
    flex-direction: column;
    gap: 1.1rem;
    animation: in 0.25s cubic-bezier(0.2, 0.8, 0.3, 1);
  }

  @keyframes in {
    from {
      opacity: 0;
      transform: translateX(4rem);
    }
  }

  /* Both rules keep a scroll over the dialog or its backdrop from moving the page behind. */
  dialog:modal {
    overscroll-behavior: contain;
  }

  dialog::backdrop {
    overflow: hidden;
    overscroll-behavior: contain;
    background: rgb(0 0 0 / 0.55);
  }

  dialog header {
    display: flex;
    align-items: start;
    justify-content: space-between;
    gap: 1rem;
  }

  dialog h1 {
    margin: 0;
    font-weight: 600;
    line-height: 1.1;
    font-size: 1.6rem;
    overflow-wrap: anywhere;
  }

  .close {
    width: 2.4rem;
    height: 2.4rem;
    border: 0;
    border-radius: 0.5rem;
    background: #ffffff14;
    color: var(--muted);
    font: inherit;
    font-size: 1.3rem;
    line-height: 1;
    cursor: pointer;
  }

  .close:hover {
    background: #ffffff24;
    color: var(--text);
  }

  dialog > :global(.button) {
    flex: none;
    height: 2.6rem;
    font: 1rem "Friz Quadrata", serif;
  }

  dialog :global(dl) {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(7rem, 1fr));
    gap: 0.75rem 1rem;
    margin: 0;
    font-size: 0.95rem;
  }

  dialog :global(dl .wide) {
    grid-column: 1 / -1;
  }

  dialog :global(dt) {
    color: var(--muted);
    font-size: 0.85rem;
  }

  dialog :global(dd) {
    margin: 0;
    overflow-wrap: anywhere;
  }

  @media (prefers-reduced-motion: reduce) {
    dialog[open] {
      animation: none;
    }
  }
</style>
