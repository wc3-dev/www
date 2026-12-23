<!-- The head of a page that starts from its search: its name, the search, and suggestions of what to look for. -->
<script lang="ts">
import type { Snippet } from "svelte";

interface Props {
  title: string;
  placeholder: string;
  /** What the search is called to those who cannot see it. */
  label: string;
  value: string;
  /** The suggestions, as list items with a button or a link each. */
  children: Snippet;
}

let { title, placeholder, label, value = $bindable(), children }: Props = $props();
let input = $state<HTMLInputElement>();

export function focus() {
  input?.focus();
}
</script>

<div class="ask" class:busy={value.trim()}>
  <h1>{title}</h1>
  <search>
    <input
      type="search"
      {placeholder}
      aria-label={label}
      autocomplete="off"
      spellcheck="false"
      bind:value
      bind:this={input}
    />
  </search>
  <ul class="suggestions" aria-label="Suggestions">
    {@render children()}
  </ul>
</div>

<style>
  h1 {
    margin: 0;
    font-weight: 600;
    line-height: 1.1;
  }

  .ask {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    justify-items: center;
    gap: 1.15rem;
    padding: min(11vh, 6rem) 0 2.25rem;
    text-align: center;
  }

  .ask h1 {
    font-size: clamp(1.9rem, 5vw, 3.2rem);
  }

  /* Once something is typed the results take the room of the heading. */
  .ask.busy {
    padding-block: 1.5rem;
  }

  .ask.busy h1 {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
  }

  search {
    width: min(100%, 45rem);
  }

  input[type="search"] {
    box-sizing: border-box;
    width: 100%;
    height: 4rem;
    padding: 0 1.4rem;
    border: 1px solid #ffffff40;
    border-radius: 1rem;
    background: #0006;
    color: inherit;
    font: inherit;
    font-size: 1.3rem;
  }

  input::placeholder {
    color: var(--muted);
  }

  .suggestions {
    margin: 0;
    padding: 0;
    list-style: none;
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 0.5rem;
    max-width: 56rem;
    min-height: 3rem;
  }

  .suggestions :global(:is(a, button)) {
    display: flex;
    align-items: center;
    gap: 0.55rem;
    min-height: 3rem;
    padding: 0 0.9rem 0 0.35rem;
    border: 0;
    border-radius: 0.75rem;
    background: #ffffff12;
    color: var(--muted);
    font: inherit;
    text-decoration: none;
    cursor: pointer;
  }

  .suggestions :global(:is(a, button):hover) {
    background: #ffffff24;
    color: var(--text);
  }

  .suggestions :global(small) {
    font-size: 0.8rem;
    font-variant-numeric: tabular-nums;
    opacity: 0.8;
  }

  @media (max-width: 52rem) {
    .ask {
      padding-top: 2rem;
    }

    /* One row to scroll sideways, so that the results are not far below. */
    .suggestions {
      flex-wrap: nowrap;
      justify-content: start;
      box-sizing: border-box;
      width: calc(100% + 2rem);
      max-width: none;
      padding-inline: 1rem;
      overflow-x: auto;
      scrollbar-width: none;
    }

    .suggestions :global(:is(a, button)) {
      white-space: nowrap;
    }
  }
</style>
