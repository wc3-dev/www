<!--
  The head of a page of results: a bar of glass with the first choices and the search, which stays in view, then the
  page's menus and a row of tags to pick one from.
-->
<script lang="ts" module>
export interface Choice {
  value: string;
  text: string;
  /** How many results it leaves, once that is known. */
  n?: number;
  title?: string;
}
</script>

<script lang="ts" generics="Tag extends Choice">
import { type Snippet, tick } from "svelte";

interface Props {
  placeholder: string;
  /** What the search is called to those who cannot see it, as are the choices and the tags. */
  label: string;
  choicesLabel: string;
  tagsLabel: string;
  query: string;
  /** The first choices, of which one is always made. */
  choices: Choice[];
  choice: string;
  tags: Tag[];
  /** The tag that is picked, or nothing. */
  tag: string;
  /** What stands before a tag's name. */
  picture: Snippet<[Tag]>;
  /** Selects, and labels with a box to tick. */
  menus: Snippet;
  /** What stands at the other end from the menus. The tags then have a row of their own. */
  aside?: Snippet;
}

let {
  placeholder,
  label,
  choicesLabel,
  tagsLabel,
  query = $bindable(),
  choices,
  choice = $bindable(),
  tags,
  tag = $bindable(),
  picture,
  menus,
  aside,
}: Props = $props();

const id = $props.id();
let row = $state<HTMLElement>();
let strip = $state<HTMLElement>();
// Whether there are more tags than are in view, on either side.
let before = $state(false);
let after = $state(false);

// The picked tag stands first, so that it is in view to be let go of.
let ordered = $derived([
  ...tags.filter(({ value }) => value === tag),
  ...tags.filter(({ value }) => value !== tag),
]);

async function pick(button: HTMLElement, value: string) {
  tag = tag === value ? "" : value;
  await tick();
  // Moving a button takes the focus from it.
  button.focus({ preventScroll: true });
  strip?.scrollTo({ left: 0 });
}

function look() {
  if (!strip) return;
  before = strip.scrollLeft > 1;
  after = strip.scrollLeft + strip.clientWidth < strip.scrollWidth - 1;
}

function sized(node: HTMLElement) {
  const observer = new ResizeObserver(look);
  observer.observe(node);
  return () => observer.disconnect();
}

const turn = (way: 1 | -1) =>
  strip?.scrollBy({ left: way * strip.clientWidth * 0.8, behavior: "smooth" });

// The bar stays in view far down the results. New ones are shown from their start.
function toStart() {
  if (row && scrollY > row.offsetTop) scrollTo(0, 0);
}
</script>

<search class="bar" oninput={toStart}>
  <fieldset>
    <legend class="sr-only">{choicesLabel}</legend>
    {#each choices as { value, text, n } (value)}
      <label>
        <input class="sr-only" type="radio" name="{id}-choice" {value} bind:group={choice} />
        {text}
        {#if n !== undefined}<small>{n.toLocaleString("en")}</small>{/if}
      </label>
    {/each}
  </fieldset>
  <input
    type="search"
    {placeholder}
    aria-label={label}
    autocomplete="off"
    spellcheck="false"
    bind:value={query}
  />
</search>

<div class="row" class:apart={aside} bind:this={row}>
  <div class="menus">{@render menus()}</div>
  {@render aside?.()}
  <div class="tags" class:before class:after>
    <div class="strip" onscroll={look} bind:this={strip} {@attach sized}>
      <ul aria-label={tagsLabel} {@attach sized}>
        {#each ordered as item (item.value)}
          <li>
            <button
              type="button"
              title={item.title}
              aria-pressed={item.value === tag}
              onclick={(event) => pick(event.currentTarget, item.value)}
            >
              {@render picture(item)}
              {item.text}
              {#if item.n !== undefined}<small>{item.n.toLocaleString("en")}</small>{/if}
            </button>
          </li>
        {/each}
      </ul>
    </div>
    <!-- For the mouse alone: the keyboard moves through the tags, and touch moves the row. -->
    {#if before}
      <button class="turn" type="button" tabindex="-1" aria-hidden="true" onclick={() => turn(-1)}
        >‹</button
      >
    {/if}
    {#if after}
      <button
        class="turn next"
        type="button"
        tabindex="-1"
        aria-hidden="true"
        onclick={() => turn(1)}>›</button
      >
    {/if}
  </div>
</div>

<style>
  .bar {
    position: sticky;
    top: calc(var(--header-height) + 0.5rem);
    z-index: 5;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 0.5rem 1rem;
    padding: 0.5rem;
    border-radius: 0.9rem;
    background: #231713e0;
    box-shadow:
      inset 0 1px #ffffff30,
      inset 0 0 0 1px #ffffff14;
    backdrop-filter: blur(18px) saturate(1.3);
  }

  fieldset {
    position: relative;
    display: flex;
    flex-wrap: wrap;
    gap: 0.25rem;
    margin: 0;
    padding: 0;
    border: 0;
  }

  .bar label {
    display: flex;
    align-items: baseline;
    gap: 0.4rem;
    padding: 0.4rem 0.75rem;
    border-radius: 0.5rem;
    color: var(--muted);
    cursor: pointer;
  }

  .bar label:hover {
    background: #ffffff14;
    color: var(--text);
  }

  .bar label:has(:checked) {
    background: #ffffff24;
    color: var(--gold);
  }

  .bar label:has(:focus-visible) {
    outline: 2px solid var(--gold);
  }

  input[type="search"] {
    box-sizing: border-box;
    flex: 1 1 17rem;
    max-width: 28rem;
    height: 2.4rem;
    padding: 0 0.9rem;
    border: 1px solid #ffffff33;
    border-radius: 0.5rem;
    background: #0006;
    color: inherit;
    font: inherit;
  }

  input::placeholder {
    color: var(--muted);
  }

  small {
    font-size: 0.8rem;
    font-variant-numeric: tabular-nums;
    opacity: 0.8;
  }

  .row {
    display: flex;
    align-items: center;
    gap: 0.5rem 1rem;
    margin: 0.7rem 0 0.9rem;
  }

  .apart {
    flex-wrap: wrap;
    justify-content: space-between;
  }

  .menus {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.4rem;
  }

  .menus :global(:is(select, label)) {
    box-sizing: border-box;
    height: 2.4rem;
    border: 1px solid #ffffff33;
    border-radius: 0.5rem;
    background: #1a110d;
    color: var(--text);
    font: inherit;
    font-size: 0.9rem;
    cursor: pointer;
  }

  /* As wide as what is chosen, where the browser can do that. */
  .menus :global(select) {
    field-sizing: content;
    max-width: 11rem;
    padding: 0 0.5rem;
    text-overflow: ellipsis;
  }

  @supports not (field-sizing: content) {
    .menus :global(select) {
      width: 7.2rem;
    }
  }

  .menus :global(select:disabled) {
    color: var(--muted);
    cursor: default;
  }

  /* The box to tick is drawn as a light that comes on. */
  .menus :global(label) {
    position: relative;
    display: flex;
    align-items: center;
    gap: 0.45rem;
    padding: 0 0.75rem;
    white-space: nowrap;
  }

  .menus :global(label::before) {
    content: "";
    width: 0.65rem;
    height: 0.65rem;
    border-radius: 50%;
    box-shadow: inset 0 0 0 2px currentColor;
  }

  .menus :global(label:has(:checked)::before) {
    background: currentColor;
  }

  .menus :global(label:has(:focus-visible)) {
    outline: 2px solid var(--gold);
  }

  .menus :global(:is(.set, label:has(:checked))) {
    border-color: color-mix(in srgb, var(--gold) 60%, transparent);
    color: var(--gold);
  }

  .menus :global(:is(option, optgroup)) {
    color: var(--text);
  }

  .tags {
    position: relative;
    flex: 1 1 0;
    min-width: 0;
  }

  .apart .tags {
    flex-basis: 100%;
  }

  .strip {
    --start: 0rem;
    --end: 0rem;
    overflow-x: auto;
    scrollbar-width: none;
    mask-image: linear-gradient(
      90deg,
      transparent,
      #000 var(--start),
      #000 calc(100% - var(--end)),
      transparent
    );
  }

  .before .strip {
    --start: 4rem;
  }

  .after .strip {
    --end: 4rem;
  }

  ul {
    display: flex;
    gap: 0.4rem;
    width: max-content;
    min-height: 2.4rem;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  li button {
    display: flex;
    align-items: center;
    gap: 0.45rem;
    height: 2.4rem;
    padding: 0 0.75rem 0 0.3rem;
    border: 0;
    border-radius: 0.6rem;
    background: #ffffff12;
    color: var(--muted);
    font: inherit;
    font-size: 0.95rem;
    white-space: nowrap;
    cursor: pointer;
  }

  li button:hover {
    background: #ffffff24;
    color: var(--text);
  }

  /* Outside the button it would be cut off with the row. */
  li button:focus-visible {
    outline-offset: -2px;
  }

  li [aria-pressed="true"] {
    background: #ffffff2b;
    color: var(--gold);
  }

  .turn {
    position: absolute;
    top: 0.2rem;
    left: 0;
    width: 2rem;
    height: 2rem;
    padding: 0 0 0.2rem;
    border: 0;
    border-radius: 50%;
    background: #3a2620;
    box-shadow: inset 0 0 0 1px #ffffff26;
    color: var(--text);
    font: inherit;
    font-size: 1.4rem;
    line-height: 1;
    cursor: pointer;
  }

  .turn:hover {
    background: #533730;
  }

  .next {
    right: 0;
    left: auto;
  }

  @media (max-width: 56rem) {
    input[type="search"] {
      max-width: none;
    }
  }

  @media (max-width: 52rem) {
    .bar {
      position: static;
    }

    .bar label {
      gap: 0.3rem;
      padding-inline: 0.5rem;
    }

    fieldset {
      gap: 0;
    }

    input[type="search"] {
      flex-basis: 100%;
    }

    .row {
      flex-wrap: wrap;
    }

    .menus {
      flex: 1 1 100%;
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(6rem, 1fr));
    }

    .menus :global(select) {
      width: 100%;
      max-width: none;
    }

    .tags {
      flex-basis: 100%;
    }
  }

  @media (hover: none) {
    .turn {
      display: none;
    }
  }
</style>
