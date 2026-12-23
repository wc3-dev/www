<!--
  The custom games waiting for players on Battle.net, asked for again while the page is in view. It is laid out as the
  archive is, with the maps hosted most as its tags. The homepage links here.
-->
<script lang="ts">
import { onMount, tick } from "svelte";
import Shell from "#lib/archive/Shell.svelte";
import Drawer from "#lib/finder/Drawer.svelte";
import Filters from "#lib/finder/Filters.svelte";
import {
  age,
  followLobbies,
  groupByMap,
  type List,
  type Lobby,
  nearlyFull,
  regionName,
  regionNames,
  room,
  type Slot,
  teams,
} from "#lib/lobbies/lobbies.ts";
import Mark from "#lib/lobbies/Mark.svelte";
import Button from "#lib/ui/Button.svelte";

const topMaps = 24;
const sorts = { newest: "Newest", players: "Most players", needed: "Fewest needed" };

let list = $state.raw<List>();
let failed = $state(false);
let now = $state(Date.now());

let query = $state("");
let region = $state("");
let onlyOpen = $state(false);
/** The one map shown, by its key, or nothing for all of them. */
let map = $state("");
let sort = $state<keyof typeof sorts>("newest");

/** The lobby shown in full, as it was last listed. */
let open = $state.raw<Lobby>();
let drawer = $state<Drawer>();
let copied = $state<boolean>();

const isIn = (lobby: Lobby, name: string) => !name || lobby.region === name;

// Everything but the region and the map, so that each choice can say how many lobbies it would leave.
let searched = $derived.by(() => {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  return (list?.lobbies ?? []).filter(
    (lobby) => (!onlyOpen || room(lobby) > 0) && words.every((word) => lobby.key.includes(word)),
  );
});
let matching = $derived(searched.filter((lobby) => isIn(lobby, region)));

let regions = $derived(
  [
    ...new Set([
      "",
      ...Object.keys(regionNames),
      ...(list?.lobbies ?? []).map((lobby) => lobby.region),
    ]),
  ].map((value) => ({
    value,
    text: value ? regionName(value) : "All",
    n:
      list &&
      searched.filter((lobby) => isIn(lobby, value) && (!map || lobby.mapKey === map)).length,
  })),
);

// The maps hosted most. The chosen one stays, to be let go of, even once it is no longer among them or hosted at all.
let maps = $derived.by(() => {
  const tags = groupByMap(matching)
    .filter((group, i) => i < topMaps || group.key === map)
    .map((group) => ({
      value: group.key,
      text: group.title,
      n: group.lobbies,
      title: `${plural(group.players, "player")} in ${group.regions.map(regionName).join(", ")}`,
    }));
  if (!map || tags.some(({ value }) => value === map)) return tags;
  const text = list?.lobbies.find(({ mapKey }) => mapKey === map)?.title ?? map;
  return [{ value: map, text, n: 0, title: undefined }, ...tags];
});

let found = $derived(
  matching
    .filter((lobby) => !map || lobby.mapKey === map)
    .sort((a, b) => {
      if (sort === "players") return b.numPlayers - a.numPlayers || b.created - a.created;
      // Those that are full need nobody, so they go last.
      if (sort === "needed")
        return (
          (room(a) || Number.MAX_SAFE_INTEGER) - (room(b) || Number.MAX_SAFE_INTEGER) ||
          b.created - a.created
        );
      return b.created - a.created;
    }),
);

const plural = (n: number, noun: string, many = `${noun}s`) =>
  `${n.toLocaleString("en")} ${n === 1 ? noun : many}`;

function occupant(slot: Slot): string {
  if (slot.player) return slot.player.name;
  if (slot.isComputer) return slot.computerType ? `Computer (${slot.computerType})` : "Computer";
  return "Taken";
}

// What is shown in full keeps up with the list. A lobby that has left it stays as it last was.
let gone = $derived(open && list && !list.lobbies.some(({ id }) => id === open?.id));
let onMap = $derived(
  open ? (list?.lobbies ?? []).filter(({ mapKey }) => mapKey === open?.mapKey).length : 0,
);

async function show(lobby: Lobby) {
  open = lobby;
  copied = undefined;
  await tick();
  drawer?.show();
}

async function copy(name: string) {
  try {
    await navigator.clipboard.writeText(name);
    copied = true;
  } catch {
    copied = false;
  }
  setTimeout(() => (copied = undefined), 2000);
}

function onlyMap(key: string) {
  clear();
  map = key;
  drawer?.close();
  scrollTo(0, 0);
}

function clear() {
  query = "";
  region = "";
  onlyOpen = false;
  map = "";
}

onMount(() =>
  followLobbies((followed) => {
    ({ list, failed, now } = followed);
    open = list?.lobbies.find(({ id }) => id === open?.id) ?? open;
  }),
);
</script>

<svelte:head>
  <title>Live Lobbies · wc3.dev</title>
  <link rel="icon" type="image/svg+xml" href="/wc3-dev.svg" />
  <meta name="description" content="The Warcraft III custom games open on Battle.net right now." />
</svelte:head>

<Shell current="lobbies">
  <main>
    <h1 class="sr-only">Live Lobbies</h1>
    <Filters
      placeholder="Search by game, map or host"
      label="Search lobbies"
      bind:query
      choicesLabel="Region"
      choices={regions}
      bind:choice={region}
      tagsLabel="Maps"
      tags={maps}
      bind:tag={map}
    >
      {#snippet menus()}
        <label>
          <input class="sr-only" type="checkbox" bind:checked={onlyOpen} />
          Has room
        </label>
        <select aria-label="Sort" bind:value={sort}>
          {#each Object.entries(sorts) as [value, text]}
            <option {value}>{text}</option>
          {/each}
        </select>
      {/snippet}
      {#snippet picture({ text })}
        <Mark title={text} --size="1.8rem" />
      {/snippet}
    </Filters>
    <p class="sr-only" role="status">{list ? plural(found.length, "lobby", "lobbies") : ""}</p>
    {#if failed}
      <p class="stale">
        The list of lobbies did not {list ? "refresh" : "load"}. It is tried again every half minute.
      </p>
    {/if}

    {#if found.length}
      <ul class="lobbies">
        {#each found as lobby (lobby.id)}
          <li>
            <button type="button" onclick={() => show(lobby)}>
              <Mark title={lobby.title} />
              <span class="names">
                <strong>{lobby.name}</strong>
                <span>{lobby.title}, {regionName(lobby.region)}</span>
              </span>
              <span class="players" class:near={nearlyFull(lobby)} class:full={!room(lobby)}>
                <i style:--taken="{(100 * lobby.numPlayers) / lobby.numSlots}%"></i>
                {lobby.numPlayers}/{lobby.numSlots}<span class="sr-only"> players</span>
              </span>
              <span class="age"><span class="sr-only">Open for </span>{age(lobby.created, now)}</span>
            </button>
          </li>
        {/each}
      </ul>
    {:else if list}
      <p class="empty">
        {#if list.lobbies.length}
          No lobby matches.
          <Button onclick={clear}>Show All</Button>
        {:else}
          No lobbies are open right now.
        {/if}
      </p>
    {:else if !failed}
      <p class="empty">Loading the list of lobbies</p>
    {/if}
  </main>

  <Drawer title={open?.name} bind:this={drawer}>
    {#if open}
      {#if gone}
        <p class="gone">This lobby is no longer listed. It has started or closed.</p>
      {/if}
      <dl>
        <div class="wide">
          <dt>Map</dt>
          <dd>{open.title} <span class="version">{open.version}</span></dd>
        </div>
        <div><dt>Host</dt><dd>{open.host.name}</dd></div>
        <div><dt>Region</dt><dd>{regionName(open.region)}</dd></div>
        <div>
          <dt>Open for</dt>
          <dd>{now - open.created < 60000 ? "Less than a minute" : age(open.created, now)}</dd>
        </div>
        <div class="wide">
          <dt>Players</dt>
          <dd>
            {open.numPlayers} of {open.numSlots}, {room(open) ? `room for ${room(open)}` : "full"}
            <span class="seats" class:near={nearlyFull(open)} aria-hidden="true">
              {#each { length: open.numSlots }, i}
                <i class:taken={i < open.numPlayers}></i>
              {/each}
            </span>
          </dd>
        </div>
      </dl>

      <Button onclick={() => open && copy(open.name)} autofocus>
        {copied === undefined ? "Copy Game Name" : copied ? "Copied" : "Copying Failed"}
      </Button>
      <p class="hint">To join, search for the name under Custom Games in Warcraft III.</p>

      {#each teams(open.slots) as team}
        {@const free = team.slots.filter((slot) => slot.status === "open").length}
        <section>
          <h2>{team.name}</h2>
          <ul class="team">
            <!-- Only a taken slot has a colour of its own; wc3stats gives the open ones any. -->
            {#each team.slots.filter((slot) => slot.status === "occupied") as slot}
              <li><i style:background={slot.colorHex}></i>{occupant(slot)}</li>
            {/each}
            {#if free}<li class="free">{free} open</li>{/if}
          </ul>
        </section>
      {:else}
        <p class="hint">wc3stats has not read who is in this lobby.</p>
      {/each}

      {#if onMap > 1 && map !== open.mapKey}
        <button class="others" type="button" onclick={() => open && onlyMap(open.mapKey)}>
          Show all {onMap} lobbies of {open.title}
        </button>
      {/if}
    {/if}
  </Drawer>
</Shell>

<style>
  main {
    flex: 1;
    box-sizing: border-box;
    width: min(100%, 85rem);
    margin: 0 auto;
    padding: 0.6rem 1.5rem 3rem;
  }

  p {
    margin: 0;
  }

  ul {
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .stale {
    padding-block: 0.4rem;
    color: var(--orange);
    text-align: center;
  }

  .lobbies {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    column-gap: 1.75rem;
  }

  .lobbies li {
    border-bottom: 1px solid #ffffff1f;
  }

  .lobbies button {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    width: 100%;
    min-height: 3.9rem;
    padding: 0.4rem 0.6rem;
    border: 0;
    border-radius: 0.5rem;
    background: none;
    color: var(--text);
    font: inherit;
    line-height: 1.3;
    text-align: left;
    cursor: pointer;
  }

  .lobbies button:hover {
    background: #ffffff14;
  }

  .names {
    flex: 1;
    min-width: 0;
  }

  .names > * {
    display: block;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .names strong {
    font-weight: 600;
  }

  .names span,
  .age {
    color: var(--muted);
    font-size: 0.9rem;
  }

  .players {
    --bar: var(--green);
    display: flex;
    align-items: center;
    justify-content: end;
    gap: 0.55rem;
    min-width: 6.6rem;
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }

  .players i {
    width: 3.4rem;
    height: 0.35rem;
    border-radius: 1rem;
    background: linear-gradient(90deg, var(--bar) var(--taken), #ffffff22 0);
  }

  .players.near {
    --bar: var(--gold);
  }

  .players.full {
    --bar: #8d7d70;
    color: var(--muted);
  }

  .age {
    width: 4.4rem;
    text-align: right;
    white-space: nowrap;
  }

  .empty {
    display: grid;
    justify-items: center;
    gap: 1rem;
    padding: 2.5rem 0;
    color: var(--muted);
  }

  .empty :global(.button) {
    height: 2.6rem;
    font: 1rem "Friz Quadrata", serif;
  }

  .gone {
    color: var(--orange);
  }

  .version,
  .hint {
    color: var(--muted);
  }

  .hint {
    font-size: 0.9rem;
  }

  .seats {
    display: flex;
    flex-wrap: wrap;
    gap: 0.35rem;
    margin-top: 0.5rem;
  }

  .seats i {
    width: 1.2rem;
    height: 1.2rem;
    border-radius: 0.35rem;
    box-shadow: inset 0 0 0 1.5px #ffffff4a;
  }

  .seats .taken {
    background: var(--green);
    box-shadow: none;
  }

  .seats.near .taken {
    background: var(--gold);
  }

  h2 {
    margin: 0 0 0.4rem;
    font-size: 1rem;
    font-weight: 600;
  }

  .team {
    display: flex;
    flex-wrap: wrap;
    gap: 0.3rem 0.9rem;
  }

  .team i {
    display: inline-block;
    width: 0.65rem;
    height: 0.65rem;
    margin-right: 0.45rem;
    border-radius: 0.2rem;
  }

  .free {
    color: var(--muted);
  }

  .others {
    padding: 0.6rem;
    border: 0;
    border-radius: 0.6rem;
    background: #ffffff14;
    color: var(--text);
    font: inherit;
    cursor: pointer;
  }

  .others:hover {
    background: #ffffff2b;
  }

  @media (max-width: 60rem) {
    .lobbies {
      grid-template-columns: minmax(0, 1fr);
    }
  }

  @media (max-width: 52rem) {
    main {
      padding-inline: 1rem;
    }

    .lobbies button {
      gap: 0.6rem;
      padding-inline: 0;
    }

    .players {
      min-width: 0;
    }

    .players i {
      width: 1.8rem;
    }

    .age {
      width: auto;
    }
  }
</style>
