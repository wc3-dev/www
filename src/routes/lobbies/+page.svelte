<!--
  The custom games waiting for players on Battle.net, asked for again while the page is in view. A concept: nothing
  links here yet, and search engines are asked to leave it out.
-->
<script lang="ts">
import { onMount } from "svelte";
import Shell from "#lib/archive/Shell.svelte";
import {
  groupByMap,
  type List,
  type Lobby,
  loadLobbies,
  regionName,
  regionNames,
  type Slot,
  teams,
} from "#lib/lobbies/lobbies.ts";

/** How often the list is asked for, in milliseconds. */
const every = 30000;
const topMaps = 6;
const sorts = { newest: "Newest", players: "Most players", needed: "Fewest needed" };

let list = $state.raw<List>();
let failed = $state(false);
let now = $state(Date.now());

let query = $state("");
let region = $state("All");
let onlyOpen = $state(false);
/** The one map shown, by its key. */
let map = $state<string>();
let sort = $state<keyof typeof sorts>("newest");

const left = (lobby: Lobby) => Math.max(0, lobby.numSlots - lobby.numPlayers);

// Everything but the map, so that the maps to choose from are those of the lobbies found.
let matching = $derived.by(() => {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  return (list?.lobbies ?? []).filter(
    (lobby) =>
      (region === "All" || lobby.region === region) &&
      (!onlyOpen || left(lobby) > 0) &&
      words.every((word) => lobby.key.includes(word)),
  );
});

let groups = $derived(groupByMap(matching));
// The chosen map stays in view, to be let go of, even once it is no longer among the first.
let maps = $derived(groups.filter((group, i) => i < topMaps || group.key === map));

let found = $derived(
  matching
    .filter((lobby) => map === undefined || lobby.mapKey === map)
    .sort((a, b) => {
      if (sort === "players") return b.numPlayers - a.numPlayers || b.created - a.created;
      // Those that are full need nobody, so they go last.
      if (sort === "needed")
        return (
          (left(a) || Number.MAX_SAFE_INTEGER) - (left(b) || Number.MAX_SAFE_INTEGER) ||
          b.created - a.created
        );
      return b.created - a.created;
    }),
);

let regions = $derived([
  ...new Set([...Object.keys(regionNames), ...(list?.lobbies ?? []).map((lobby) => lobby.region)]),
]);
const inRegion = (name: string) =>
  (list?.lobbies ?? []).filter((lobby) => name === "All" || lobby.region === name).length;

const plural = (n: number, noun: string, many = `${noun}s`) =>
  `${n.toLocaleString("en")} ${n === 1 ? noun : many}`;

function age(time: number): string {
  const minutes = Math.max(0, Math.floor((now - time) / 60000));
  if (minutes < 1) return "now";
  return minutes < 60 ? `${minutes} min` : `${Math.floor(minutes / 60)} h ${minutes % 60} min`;
}

function seenAgo(time: number): string {
  const seconds = Math.max(0, Math.floor((now - time) / 1000));
  if (seconds < 60) return "less than a minute ago";
  return `${age(time)} ago`;
}

function occupant(slot: Slot): string {
  if (slot.player) return slot.player.name;
  if (slot.isComputer) return slot.computerType ? `Computer (${slot.computerType})` : "Computer";
  return "Taken";
}

function clear() {
  query = "";
  region = "All";
  onlyOpen = false;
  map = undefined;
}

onMount(() => {
  let asked = 0;
  let busy = false;
  async function refresh() {
    if (busy) return;
    busy = true;
    asked = Date.now();
    try {
      list = await loadLobbies();
      failed = false;
    } catch {
      // The last list stays up, with its age.
      failed = true;
    }
    busy = false;
    now = Date.now();
  }
  const tick = () => {
    if (document.hidden) return;
    now = Date.now();
    if (now - asked >= every) refresh();
  };
  refresh();
  const timer = setInterval(tick, 5000);
  document.addEventListener("visibilitychange", tick);
  return () => {
    clearInterval(timer);
    document.removeEventListener("visibilitychange", tick);
  };
});
</script>

<svelte:head>
  <title>Live Lobbies · wc3.dev</title>
  <link rel="icon" type="image/svg+xml" href="/wc3-dev.svg" />
  <meta name="description" content="The Warcraft III custom games open on Battle.net right now." />
  <meta name="robots" content="noindex" />
</svelte:head>

<Shell current="lobbies">
  <main>
    <div class="intro">
      <div>
        <h1>Live Lobbies</h1>
        <p>
          The custom games waiting for players on Battle.net, from
          <a href="https://wc3stats.com/gamelist">wc3stats.com</a>.
        </p>
      </div>
      <search>
        <input
          type="search"
          placeholder="Search by game, map or host"
          aria-label="Search lobbies"
          autocomplete="off"
          spellcheck="false"
          bind:value={query}
        />
      </search>
    </div>

    <div class="toolbar">
      <fieldset>
        <legend class="sr-only">Region</legend>
        {#each ["All", ...regions] as name}
          <label>
            <input type="radio" name="region" value={name} bind:group={region} />
            <span>{name === "All" ? name : regionName(name)}</span>
            {#if list}<small>{inRegion(name)}</small>{/if}
          </label>
        {/each}
      </fieldset>
      <label class="open"><input type="checkbox" bind:checked={onlyOpen} /> Has room</label>
      <label class="sort">
        Sort
        <select bind:value={sort}>
          {#each Object.entries(sorts) as [value, text]}
            <option {value}>{text}</option>
          {/each}
        </select>
      </label>
    </div>

    {#if maps.length}
      <section aria-labelledby="maps">
        <h2 id="maps">Most hosted maps</h2>
        <ul class="maps">
          {#each maps as group (group.key)}
            <li>
              <button
                type="button"
                aria-pressed={group.key === map}
                onclick={() => (map = group.key === map ? undefined : group.key)}
              >
                <strong>{group.title}</strong>
                <span>{plural(group.lobbies, "lobby", "lobbies")} · {plural(group.players, "player")}</span>
                <span>{group.regions.map(regionName).join(", ")}</span>
              </button>
            </li>
          {/each}
        </ul>
      </section>
    {/if}

    <div class="status">
      <p aria-live="polite">
        {#if list}
          {plural(found.length, "lobby", "lobbies")}
        {:else if failed}
          The list of lobbies did not load. It is tried again every half minute.
        {:else}
          Loading the list of lobbies
        {/if}
      </p>
      {#if list?.seen}
        <p class:stale={failed}>
          {failed ? "Could not refresh. " : ""}Last seen on Battle.net {seenAgo(list.seen)}
        </p>
      {/if}
    </div>

    {#if found.length}
      <div class="row head" aria-hidden="true">
        <span>Game</span><span>Map</span><span>Host</span><span>Region</span><span>Players</span>
        <span>Open for</span>
      </div>
      <ul class="lobbies">
        {#each found as lobby (lobby.id)}
          <li>
            <details>
              <summary class="row">
                <strong>{lobby.name}</strong>
                <span class="map">{lobby.title} <small>{lobby.version}</small></span>
                <span class="host">{lobby.host.name}</span>
                <span class="region">{regionName(lobby.region)}</span>
                <span class="players" class:full={!left(lobby)}>
                  <meter min="0" max={lobby.numSlots} value={lobby.numPlayers} aria-hidden="true"
                  ></meter>
                  <span>{lobby.numPlayers}/{lobby.numSlots}<span class="sr-only"> players</span></span>
                </span>
                <span class="age"><span class="sr-only">Open for </span>{age(lobby.created)}</span>
              </summary>
              <div class="roster">
                {#each teams(lobby.slots) as team}
                  {@const open = team.slots.filter((slot) => slot.status === "open").length}
                  <section>
                    <h3>{team.name}</h3>
                    <ul>
                      <!-- Only a taken slot has a colour of its own; wc3stats gives the open ones any. -->
                      {#each team.slots.filter((slot) => slot.status === "occupied") as slot}
                        <li><i style:background={slot.colorHex}></i>{occupant(slot)}</li>
                      {/each}
                      {#if open}<li class="free">{open} open</li>{/if}
                    </ul>
                  </section>
                {:else}
                  <p>wc3stats has not read who is in this lobby.</p>
                {/each}
              </div>
            </details>
          </li>
        {/each}
      </ul>
    {:else if list}
      <p class="empty">
        {#if list.lobbies.length}
          No lobby matches. <button type="button" onclick={clear}>Show all</button>
        {:else}
          No lobbies are open right now.
        {/if}
      </p>
    {/if}
  </main>
</Shell>

<style>
  main {
    flex: 1;
    box-sizing: border-box;
    width: min(100% - 3rem, 90rem);
    margin: 0 auto;
    padding-block: clamp(1.25rem, 3vw, 2.5rem);
  }

  h1 {
    margin: 0;
    font-size: 1.75rem;
    font-weight: 750;
    letter-spacing: -0.02em;
    line-height: 1.2;
  }

  h2 {
    margin: 1.25rem 0 0.5rem;
    font-size: 0.875rem;
    font-weight: 650;
  }

  .intro {
    display: flex;
    flex-wrap: wrap;
    align-items: end;
    justify-content: space-between;
    gap: 1rem 2rem;
    padding-bottom: 1rem;
    border-bottom: 1px solid var(--line);
  }

  .intro p {
    margin: 0.35rem 0 0;
    color: var(--muted);
  }

  .intro a {
    color: var(--gold);
    text-decoration: none;
  }

  .intro a:hover {
    text-decoration: underline;
  }

  search {
    flex: 0 1 22rem;
  }

  input[type="search"],
  select {
    box-sizing: border-box;
    padding: 0.5rem 0.75rem;
    border: 1px solid var(--line);
    border-radius: 0.4rem;
    background: var(--surface);
    color: var(--text);
    font: inherit;
    font-size: 0.875rem;
  }

  input[type="search"] {
    width: 100%;
  }

  input::placeholder {
    color: var(--muted);
  }

  .toolbar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.75rem 1.5rem;
    margin-top: 1rem;
    color: var(--muted);
    font-size: 0.875rem;
  }

  fieldset {
    display: flex;
    flex-wrap: wrap;
    gap: 0.3rem;
    margin: 0;
    padding: 0;
    border: 0;
  }

  fieldset label {
    display: flex;
    align-items: baseline;
    gap: 0.4rem;
    padding: 0.35rem 0.65rem;
    border: 1px solid var(--line);
    border-radius: 0.35rem;
    cursor: pointer;
  }

  fieldset label:hover {
    background: var(--surface);
    color: var(--text);
  }

  /* The radio stays focusable and read out; the label shows which one is chosen. */
  fieldset input {
    position: absolute;
    opacity: 0;
    pointer-events: none;
  }

  fieldset label:has(:checked) {
    background: var(--ember);
    color: var(--gold);
  }

  fieldset label:has(:focus-visible) {
    outline: 2px solid var(--gold);
    outline-offset: 1px;
  }

  fieldset small {
    font-variant-numeric: tabular-nums;
    opacity: 0.75;
  }

  .open {
    cursor: pointer;
  }

  .open input {
    accent-color: var(--gold);
  }

  .sort {
    margin-left: auto;
  }

  .sort select {
    margin-left: 0.35rem;
    padding-block: 0.35rem;
  }

  ul {
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .maps {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(100%, 13rem), 1fr));
    gap: 0.75rem;
  }

  .maps button {
    display: flex;
    flex-direction: column;
    gap: 0.15rem;
    width: 100%;
    height: 100%;
    padding: 0.65rem 0.8rem;
    border: 1px solid var(--line);
    border-radius: 0.5rem;
    background: var(--surface);
    color: var(--muted);
    font: inherit;
    font-size: 0.775rem;
    text-align: left;
    cursor: pointer;
  }

  .maps button:hover,
  .maps [aria-pressed="true"] {
    border-color: var(--gold);
  }

  .maps [aria-pressed="true"] {
    background: var(--ember);
  }

  .maps strong {
    overflow-wrap: anywhere;
    color: var(--text);
    font-size: 0.875rem;
    font-weight: 600;
  }

  .status {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    gap: 0.25rem 1rem;
    margin: 1.5rem 0 0.6rem;
    color: var(--muted);
    font-size: 0.875rem;
  }

  .status p {
    margin: 0;
  }

  .stale {
    color: var(--orange);
  }

  .row {
    display: grid;
    grid-template-columns:
      minmax(0, 2fr) minmax(0, 2fr) minmax(0, 1.2fr) 5.5rem 8rem 5.5rem;
    align-items: center;
    gap: 1rem;
    padding: 0.55rem 0.9rem;
    font-size: 0.875rem;
  }

  .row > * {
    overflow-wrap: anywhere;
  }

  .head {
    padding-block: 0 0.35rem;
    color: var(--muted);
    font-size: 0.775rem;
  }

  .lobbies {
    border: 1px solid var(--line);
    border-radius: 0.5rem;
    background: var(--surface);
  }

  .lobbies > li + li {
    border-top: 1px solid var(--line);
  }

  summary {
    list-style: none;
    cursor: pointer;
  }

  summary::-webkit-details-marker {
    display: none;
  }

  summary:hover strong,
  [open] > summary strong {
    color: var(--gold);
  }

  summary strong {
    font-weight: 600;
  }

  .map small,
  .host,
  .region,
  .age {
    color: var(--muted);
  }

  .players,
  .age {
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }

  .players {
    display: flex;
    align-items: center;
    gap: 0.6rem;
  }

  .full {
    color: var(--muted);
  }

  meter {
    appearance: none;
    width: 3.5rem;
    height: 0.4rem;
    border: 0;
    border-radius: 1rem;
    overflow: hidden;
    background: var(--sunken);
  }

  meter::-webkit-meter-bar {
    height: 100%;
    border: 0;
    border-radius: 1rem;
    background: var(--sunken);
  }

  meter::-webkit-meter-optimum-value {
    background: var(--green);
  }

  meter::-moz-meter-bar {
    background: var(--green);
  }

  .full meter::-webkit-meter-optimum-value {
    background: var(--muted);
  }

  .full meter::-moz-meter-bar {
    background: var(--muted);
  }

  .roster {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(100%, 13rem), 1fr));
    gap: 1rem;
    padding: 0.75rem 0.9rem 1rem;
    border-top: 1px solid var(--line);
    background: var(--sunken);
    font-size: 0.825rem;
  }

  .roster p {
    grid-column: 1 / -1;
    margin: 0;
    color: var(--muted);
  }

  .roster h3 {
    margin: 0 0 0.3rem;
    color: var(--muted);
    font-size: 0.775rem;
    font-weight: 650;
  }

  .roster li {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    padding-block: 0.1rem;
    overflow-wrap: anywhere;
  }

  .roster i {
    flex: none;
    width: 0.6rem;
    height: 0.6rem;
    border: 1px solid var(--line);
    border-radius: 0.15rem;
  }

  .roster .free {
    color: var(--muted);
  }

  /* A lobby without teams has all its width for the one list. */
  .roster section:only-child {
    grid-column: 1 / -1;
  }

  .roster section:only-child ul {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(100%, 13rem), 1fr));
    column-gap: 1rem;
  }

  .empty {
    padding-block: 2.5rem;
    color: var(--muted);
    text-align: center;
  }

  .empty button {
    padding: 0;
    border: 0;
    background: none;
    color: var(--gold);
    font: inherit;
    cursor: pointer;
  }

  @media (max-width: 52rem) {
    main {
      width: calc(100% - 2rem);
    }

    search {
      flex-basis: 100%;
    }

    .sort {
      margin-left: 0;
    }

    .maps {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }

    .head {
      display: none;
    }

    /* The game and its players first, then the map and how long it has been open, then who and where. */
    .row {
      grid-template-columns: minmax(0, 1fr) auto;
      gap: 0.15rem 1rem;
    }

    .players {
      grid-area: 1 / 2;
      justify-self: end;
    }

    .age {
      grid-area: 2 / 2;
      justify-self: end;
    }

    .region {
      justify-self: end;
    }
  }
</style>
