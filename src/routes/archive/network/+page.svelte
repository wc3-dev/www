<!--
  Who is sharing the archive's torrent: the swarm as the Worker last found it, and how many of the archive's
  resources that leaves well or badly seeded.
-->
<script lang="ts">
import { onMount } from "svelte";
import {
  archive,
  collections,
  formatSize,
  loadIndex,
  type Resource,
} from "#lib/archive/catalog.ts";
import Shell from "#lib/archive/Shell.svelte";
import {
  countHealth,
  countSeeds,
  healthNames,
  healths,
  loadSwarm,
  type Swarm,
} from "#lib/archive/swarm.ts";

const total = archive.resources.toLocaleString("en");

// The health of each resource needs the index, which says where in the torrent it is.
let resources = $state.raw<Resource[]>();
let swarm = $state.raw<Swarm>();
let swarmFailed = $state(false);
let now = $state(Date.now());

let healthCounts = $derived(resources && swarm && countHealth(countSeeds(resources, swarm)));

const plural = (n: number, noun: string) =>
  `${n.toLocaleString("en")} ${noun}${n === 1 ? "" : "s"}`;

function ago(time: string): string {
  const minutes = Math.max(0, Math.floor((now - Date.parse(time)) / 60000));
  if (minutes < 1) return "Just now";
  return minutes < 60
    ? `${plural(minutes, "minute")} ago`
    : `${plural(Math.floor(minutes / 60), "hour")} ago`;
}

const clock = (time: string, timeZone?: string) =>
  new Date(time).toLocaleTimeString(timeZone && "en-GB", { timeZone });

onMount(() => {
  loadIndex().then(
    (loaded) => {
      resources = loaded;
    },
    // The counts then stay blank; the rest does not need it.
    () => {},
  );
  // A new check of the peers can take some seconds.
  loadSwarm().then(
    (loaded) => {
      now = Date.now();
      swarm = loaded;
    },
    () => {
      swarmFailed = true;
    },
  );
  const timer = setInterval(() => {
    now = Date.now();
  }, 30000);
  return () => clearInterval(timer);
});
</script>

<svelte:head>
  <title>Network summary · Asset Archive · wc3.dev</title>
  <link rel="icon" type="image/svg+xml" href="/wc3-dev.svg" />
  <meta
    name="description"
    content="Who is sharing the Warcraft III asset archive, and how well seeded its resources are."
  />
</svelte:head>

<Shell current="true">
  <main>
    <h1>Network summary</h1>
    <p class="lead">
      Who is sharing the <a href="/archive">Asset Archive</a>, and how well seeded its resources are.
    </p>

    <div class="panels">
      <section>
        <h2>Catalog</h2>
        <dl>
          <div><dt>Total assets</dt><dd>{total}</dd></div>
          <div><dt>Total size</dt><dd>{formatSize(archive.size)}</dd></div>
          <div><dt>Files</dt><dd>{archive.files.toLocaleString("en")}</dd></div>
          <div><dt>Collections</dt><dd>{collections.length}</dd></div>
        </dl>
      </section>
      <section>
        <h2>Swarm</h2>
        <dl>
          <div><dt>Seeds</dt><dd>{swarm?.seeds.toLocaleString("en") ?? "–"}</dd></div>
          <div><dt>Leechers</dt><dd>{swarm?.leechers.toLocaleString("en") ?? "–"}</dd></div>
          <div>
            <dt>Total peers</dt>
            <dd>{swarm ? (swarm.seeds + swarm.leechers).toLocaleString("en") : "–"}</dd>
          </div>
          <div>
            <dt>Ratio</dt>
            <dd>
              {#if !swarm || (!swarm.seeds && !swarm.leechers)}
                –
              {:else}
                {swarm.leechers ? (swarm.seeds / swarm.leechers).toFixed(2) : "∞"}
              {/if}
            </dd>
          </div>
        </dl>
      </section>
      <section>
        <h2>Asset health</h2>
        <dl>
          {#each healths as name}
            <div>
              <dt>{healthNames[name][0]} <small>{healthNames[name][1]}</small></dt>
              <dd class={name}>{healthCounts?.[name].toLocaleString("en") ?? "–"}</dd>
            </div>
          {/each}
        </dl>
      </section>
      <section>
        <h2>Last check</h2>
        <dl>
          <div><dt>UTC</dt><dd>{swarm ? clock(swarm.checked, "UTC") : "–"}</dd></div>
          <div><dt>Your time</dt><dd>{swarm ? clock(swarm.checked) : "–"}</dd></div>
          <div>
            <dt>Peers that answered</dt>
            <dd>
              {swarm
                ? `${swarm.reached} of ${Math.max(swarm.reached, swarm.seeds + swarm.leechers)}`
                : "–"}
            </dd>
          </div>
        </dl>
        <p aria-live="polite">
          {#if swarm}
            {ago(swarm.checked)}
          {:else if swarmFailed}
            The check did not work. Reload the page to try again.
          {:else}
            Checking who is sharing
          {/if}
        </p>
      </section>
    </div>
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

  .lead {
    margin: 0.35rem 0 0;
    color: var(--muted);
  }

  .lead a {
    color: var(--gold);
    text-decoration: none;
  }

  .lead a:hover {
    text-decoration: underline;
  }

  .panels {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 14.5rem), 1fr));
    gap: 0.75rem;
    margin-top: 1.5rem;
  }

  .panels section {
    padding: 0.85rem 1rem;
    border: 1px solid var(--line);
    border-radius: 0.5rem;
    background: var(--surface);
  }

  .panels h2 {
    margin: 0 0 0.55rem;
    padding-bottom: 0.45rem;
    border-bottom: 1px solid var(--line);
    color: var(--gold);
    font-size: 0.875rem;
    font-weight: 650;
  }

  .panels dl {
    margin: 0;
    font-size: 0.875rem;
  }

  .panels dl div {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 0.75rem;
    padding-block: 0.15rem;
  }

  .panels dt {
    color: var(--muted);
  }

  .panels dt small {
    font-size: 0.75rem;
    white-space: nowrap;
    opacity: 0.75;
  }

  .panels dd {
    margin: 0;
    font-weight: 650;
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }

  .panels p {
    margin: 0.35rem 0 0;
    color: var(--muted);
    font-size: 0.825rem;
  }

  .healthy {
    color: var(--green);
  }

  .vulnerable {
    color: var(--gold);
  }

  .critical {
    color: var(--orange);
  }

  .seedless {
    color: var(--red);
  }

  @media (max-width: 52rem) {
    main {
      width: calc(100% - 2rem);
    }
  }
</style>
