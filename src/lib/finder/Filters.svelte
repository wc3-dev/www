<!--
  The head of a page of results: a bar of glass with the first choices, the search and the order, which stays in view,
  then a row of tags. The plus opens a search of every tag, to pick more of them than the row has.
-->
<script lang="ts" module>
export interface Choice {
  value: string;
  text: string;
  /** How many results it leaves, once that is known. */
  n?: number;
}

export interface Tag extends Choice {
  title?: string;
  /** What it is, where its name does not say so. */
  kind?: string;
  /** What else it is found by. */
  also?: string;
  /** Kept out of the row, but not out of its search. */
  aside?: boolean;
}
</script>

<script lang="ts">
import { type Snippet, tick } from "svelte";

interface Props {
  placeholder: string;
  /** What the search is called to those who cannot see it, as are the choices. */
  label: string;
  choicesLabel: string;
  query: string;
  /** The first choices, of which one is always made. */
  choices: Choice[];
  choice: string;
  /** The orders of the results. */
  sorts: { value: string; text: string; disabled?: boolean }[];
  sort: string;
  /** What the tags are, as in "Add a map". */
  noun: string;
  /** Every tag that leaves some results, and those picked, the most used first. */
  tags: Tag[];
  picked: string[];
  /** What stands before a tag's name in the row. */
  picture: Snippet<[Tag]>;
  /** What stands at the end of the row. */
  end?: Snippet;
}

let {
  placeholder,
  label,
  choicesLabel,
  query = $bindable(),
  choices,
  choice = $bindable(),
  sorts,
  sort = $bindable(),
  noun,
  tags,
  picked = $bindable(),
  picture,
  end,
}: Props = $props();

/** How many tags the row and its search show. */
const inRow = 24;
const inSearch = 80;

const id = $props.id();
let row = $state<HTMLElement>();
let strip = $state<HTMLElement>();
let plus = $state<HTMLButtonElement>();
let adder = $state<HTMLElement>();
let field = $state<HTMLInputElement>();
let wanted = $state("");
// Whether there are more tags than are in view, on either side.
let before = $state(false);
let after = $state(false);

// The picked tags stand first, so that they are in view to be let go of.
let ordered = $derived([
  ...picked.flatMap((value) => tags.find((tag) => tag.value === value) ?? []),
  ...tags.filter(({ value, aside }) => !aside && !picked.includes(value)).slice(0, inRow),
]);

// Those whose name starts with what is typed, then those that have it in their name, then those of such a kind.
let matches = $derived.by(() => {
  const text = wanted.trim().toLowerCase();
  const rank = ({ text: name, kind = "", also = "" }: Tag) => {
    const lower = name.toLowerCase();
    if (lower.startsWith(text) || also.split(" ").includes(text)) return 0;
    if (lower.includes(text)) return 1;
    return kind.toLowerCase().includes(text) ? 2 : 3;
  };
  const free = tags.filter(({ value }) => !picked.includes(value));
  if (!text)
    return [...free.filter((tag) => !tag.aside), ...free.filter((tag) => tag.aside)].slice(0, inSearch);
  const ranks: Tag[][] = [[], [], [], []];
  for (const tag of free) ranks[rank(tag)].push(tag);
  return ranks.slice(0, 3).flat().slice(0, inSearch);
});

async function pick(button: HTMLElement, value: string) {
  picked = picked.includes(value) ? picked.filter((one) => one !== value) : [...picked, value];
  await tick();
  // Moving a button takes the focus from it, and one let go of may have left the row.
  (button.isConnected ? button : plus)?.focus({ preventScroll: true });
  strip?.scrollTo({ left: 0 });
}

// The search stays open, to add more than one.
async function add(value: string) {
  picked = [...picked, value];
  wanted = "";
  field?.focus();
  await tick();
  strip?.scrollTo({ left: 0 });
}

// It opens under the plus, and goes with it when the page is scrolled.
function place(event: ToggleEvent) {
  if (!adder || !plus || event.newState !== "open") return;
  wanted = "";
  const box = plus.getBoundingClientRect();
  adder.style.left = `${box.left + scrollX}px`;
  adder.style.top = `${box.bottom + scrollY}px`;
}

// Enter adds the first match. The arrows move between the field and the matches.
function onkeydown(event: KeyboardEvent) {
  if (event.key === "Enter" && event.target === field) {
    event.preventDefault();
    if (matches.length) add(matches[0].value);
  }
  const way = { ArrowDown: 1, ArrowUp: -1 }[event.key];
  if (!way || !adder) return;
  event.preventDefault();
  const stops = [...adder.querySelectorAll<HTMLElement>("input, button")];
  stops[stops.indexOf(document.activeElement as HTMLElement) + way]?.focus();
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
  <div class="find">
    <input
      type="search"
      {placeholder}
      aria-label={label}
      autocomplete="off"
      spellcheck="false"
      bind:value={query}
    />
    <select aria-label="Sort" bind:value={sort}>
      {#each sorts as { value, text, disabled } (value)}
        <option {value} {disabled}>{text}</option>
      {/each}
    </select>
  </div>
</search>

<div class="row" bind:this={row}>
  <button
    class="plus"
    type="button"
    aria-label="Add a {noun}"
    title="Add a {noun}"
    popovertarget="{id}-adder"
    bind:this={plus}>+</button
  >
  <!-- svelte-ignore a11y_no_static_element_interactions: the keys only move between its field and its buttons. -->
  <div
    class="adder"
    id="{id}-adder"
    popover="auto"
    onbeforetoggle={place}
    {onkeydown}
    bind:this={adder}
  >
    <!-- svelte-ignore a11y_autofocus: it is the first thing in what the plus opens. -->
    <input
      type="search"
      placeholder="Add a {noun}"
      aria-label="Search the {noun}s"
      autocomplete="off"
      spellcheck="false"
      autofocus
      bind:value={wanted}
      bind:this={field}
    />
    <ul aria-label="Matching {noun}s">
      {#each matches as { value, text, kind, n, title } (value)}
        <li>
          <button type="button" {title} onclick={() => add(value)}>
            <span>{text}</span>
            {#if kind}<small>{kind}</small>{/if}
            {#if n !== undefined}<small class="n">{n.toLocaleString("en")}</small>{/if}
          </button>
        </li>
      {:else}
        <li class="none">No {noun} matches.</li>
      {/each}
    </ul>
  </div>

  <div class="tags" class:before class:after>
    <div class="strip" onscroll={look} bind:this={strip} {@attach sized}>
      <ul aria-label="Most used {noun}s" {@attach sized}>
        {#each ordered as tag (tag.value)}
          {@const on = picked.includes(tag.value)}
          <li>
            <button
              type="button"
              title={tag.title}
              aria-pressed={on}
              onclick={(event) => pick(event.currentTarget, tag.value)}
            >
              {@render picture(tag)}
              {tag.text}
              {#if on}
                <span class="off" aria-hidden="true">×</span>
              {:else if tag.n !== undefined}
                <small>{tag.n.toLocaleString("en")}</small>
              {/if}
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
  {@render end?.()}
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

  .find {
    flex: 1 1 19rem;
    display: flex;
    min-width: 0;
    gap: 0.5rem;
    max-width: 34rem;
  }

  input[type="search"],
  select {
    box-sizing: border-box;
    height: 2.4rem;
    border: 1px solid #ffffff33;
    border-radius: 0.5rem;
    color: inherit;
    font: inherit;
  }

  input[type="search"] {
    flex: 1;
    min-width: 0;
    padding: 0 0.9rem;
    background: #0006;
  }

  select {
    field-sizing: content;
    flex: none;
    padding: 0 0.5rem;
    background: #1a110d;
    font-size: 0.9rem;
    cursor: pointer;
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
    gap: 0.4rem;
    margin: 0.7rem 0 0.9rem;
  }

  .plus {
    flex: none;
    width: 2.4rem;
    height: 2.4rem;
    padding: 0 0 0.15rem;
    border: 1px solid #ffffff33;
    border-radius: 0.6rem;
    background: #1a110d;
    color: var(--gold);
    font: inherit;
    font-size: 1.5rem;
    line-height: 1;
    cursor: pointer;
  }

  .plus:hover,
  .plus:has(+ :popover-open) {
    border-color: var(--gold);
  }

  .adder {
    position: absolute;
    box-sizing: border-box;
    width: min(22rem, 100vw - 2rem);
    margin: 0.4rem 0 0;
    padding: 0.6rem;
    border: 1px solid var(--line);
    border-radius: 0.75rem;
    background: var(--surface);
    box-shadow: 0 0.75rem 2rem #0008;
    color: var(--text);
  }

  .adder input {
    width: 100%;
  }

  .adder ul {
    display: block;
    width: auto;
    max-height: min(22rem, 50vh);
    margin-top: 0.5rem;
    overflow-y: auto;
    overscroll-behavior: contain;
    scrollbar-width: thin;
  }

  .adder button {
    display: flex;
    align-items: baseline;
    gap: 0.5rem;
    width: 100%;
    padding: 0.4rem 0.6rem;
    border: 0;
    border-radius: 0.45rem;
    background: none;
    color: inherit;
    font: inherit;
    text-align: left;
    cursor: pointer;
  }

  .adder button:is(:hover, :focus-visible) {
    background: #ffffff1f;
  }

  .adder button:focus-visible {
    outline-offset: -2px;
  }

  .adder small {
    color: var(--muted);
  }

  .n {
    margin-left: auto;
  }

  .none {
    padding: 0.4rem 0.6rem;
    color: var(--muted);
  }

  .tags {
    position: relative;
    flex: 1 1 0;
    min-width: 0;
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

  .tags li button {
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

  .tags li button:hover {
    background: #ffffff24;
    color: var(--text);
  }

  /* Outside the button it would be cut off with the row. */
  .tags li button:focus-visible {
    outline-offset: -2px;
  }

  .tags li [aria-pressed="true"] {
    background: #ffffff2b;
    color: var(--gold);
  }

  .off {
    font-size: 1.15rem;
    line-height: 1;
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

  @media (max-width: 60rem) {
    .find {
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

    .find {
      flex-basis: 100%;
    }

    .row {
      flex-wrap: wrap;
    }

    /* What stands at the end goes below. */
    .tags {
      flex-basis: calc(100% - 2.8rem);
    }
  }

  @media (hover: none) {
    .turn {
      display: none;
    }
  }
</style>
