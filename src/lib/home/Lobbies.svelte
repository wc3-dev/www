<!-- The newest games with room on Battle.net, kept up to date while the page is in view. -->
<script lang="ts">
import { onMount } from "svelte";
import { age, type Followed, followLobbies, room } from "#lib/lobbies/lobbies.ts";
import Side from "./Side.svelte";

const most = 7;

let followed = $state.raw<Followed>();

let all = $derived(followed?.list?.lobbies);
let games = $derived(
  (all ?? [])
    .filter(room)
    .sort((a, b) => b.created - a.created)
    .slice(0, most),
);

onMount(() =>
  followLobbies((now) => {
    followed = now;
  }),
);
</script>

<Side at="left" title="Lobbies" href="/lobbies">
  {#snippet count()}{#if all}{all.length} open{/if}{/snippet}

  {#if followed && games.length}
    <ul>
      {#each games as lobby (lobby.id)}
        <li>
          <a href="/lobbies">
            <strong>{lobby.name}</strong>
            <span class="players">
              {lobby.numPlayers}/{lobby.numSlots}<span class="sr-only"> players</span>
            </span>
            <span>{lobby.title}</span>
            <span class="age">{age(lobby.created, followed.now)}</span>
          </a>
        </li>
      {/each}
    </ul>
  {:else if all}
    <p>No game is waiting for players right now.</p>
  {:else if followed?.failed}
    <p>The list of lobbies did not load. It is tried again every half minute.</p>
  {:else}
    <!-- As high as the list, so that the page does not move when it comes. -->
    <ul class="coming" aria-label="Loading the list of lobbies">
      {#each { length: most }}<li></li>{/each}
    </ul>
  {/if}
</Side>

<style>
  ul {
    margin: 0;
    padding: 0;
    list-style: none;
  }

  li {
    height: 60px;
    border-bottom: 1px solid var(--line);
  }

  li:last-child {
    border-bottom: 0;
  }

  a {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    align-content: center;
    gap: 0 12px;
    height: 100%;
    color: var(--soft);
    font-size: 14px;
    text-decoration: none;
  }

  a > * {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  strong {
    color: var(--ink);
    font-size: 16px;
    font-weight: 600;
  }

  a:hover strong {
    text-decoration: underline 1px;
    text-underline-offset: 3px;
  }

  .players {
    color: var(--gold);
    font-size: 16px;
  }

  .players,
  .age {
    text-align: right;
  }

  p {
    margin: 0;
    color: var(--soft);
  }

  .coming li {
    background: linear-gradient(#ffffff14 0 0) 0 16px / 55% 10px no-repeat,
      linear-gradient(#ffffff0d 0 0) 0 36px / 35% 8px no-repeat;
  }
</style>
