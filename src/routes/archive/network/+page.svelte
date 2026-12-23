<!--
  How well seeded the archive's torrent is: the swarm as the Worker last found it, how many of the archive's resources
  that leaves well or badly seeded, and how many copies there are of the archive's parts.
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
  spread,
} from "#lib/archive/swarm.ts";

const total = archive.resources.toLocaleString("en");

// The health of each resource needs the index, which says where in the torrent it is.
let resources = $state.raw<Resource[]>();
let swarm = $state.raw<Swarm>();
let swarmFailed = $state(false);
let now = $state(Date.now());

let copies = $derived(swarm && spread(swarm));

let healthCounts = $derived(resources && swarm && countHealth(countSeeds(resources, swarm)));

const plural = (n: number, noun: string, many = `${noun}s`) =>
  `${n.toLocaleString("en")} ${n === 1 ? noun : many}`;

function ago(time: string): string {
  const minutes = Math.max(0, Math.floor((now - Date.parse(time)) / 60000));
  if (minutes < 1) return "Just now";
  return minutes < 60
    ? `${plural(minutes, "minute")} ago`
    : `${plural(Math.floor(minutes / 60), "hour")} ago`;
}

const percent = (share: number) =>
  share > 0 && share < 0.01 ? "less than 1%" : `${Math.round(share * 100)}%`;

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
    content="How well seeded the Warcraft III asset archive is, as a whole and by resource."
  />
</svelte:head>

<Shell current="network">
  <main>
    <h1>Network Summary</h1>
    <p class="checked" aria-live="polite">
      {#if swarm}
        Checked {ago(swarm.checked).toLowerCase()}
      {:else if swarmFailed}
        The check did not work. Reload the page to try again.
      {:else}
        Checking the network
      {/if}
    </p>

    <dl class="figures">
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

    <section>
      <h2>Asset health</h2>
      <div class="share" aria-hidden="true">
        {#each healths as name}
          {#if healthCounts?.[name]}
            <i
              class={name}
              style:flex-grow={healthCounts[name]}
              title="{healthNames[name][0]}: {plural(healthCounts[name], 'asset')}"
            ></i>
          {/if}
        {/each}
      </div>
      <dl class="health">
        {#each healths as name}
          <div>
            <dt><i class={name}></i>{healthNames[name][0]} <small>{healthNames[name][1]}</small></dt>
            <dd>{healthCounts?.[name].toLocaleString("en") ?? "–"}</dd>
          </div>
        {/each}
      </dl>
      <p class="copies">
        {#if !copies}
          –
        {:else if copies.fewest}
          Every part of the archive has at least {plural(copies.fewest, "copy", "copies")}.
          {#if copies.more}{percent(copies.more)} of it has more.{/if}
        {:else}
          {percent(1 - copies.more)} of the archive has no copy right now.
        {/if}
      </p>
    </section>

    <div class="pair">
      <section>
        <h2>Catalog</h2>
        <dl class="lines">
          <div><dt>Total assets</dt><dd>{total}</dd></div>
          <div><dt>Total size</dt><dd>{formatSize(archive.size)}</dd></div>
          <div><dt>Files</dt><dd>{archive.files.toLocaleString("en")}</dd></div>
          <div><dt>Collections</dt><dd>{collections.length}</dd></div>
        </dl>
      </section>
      <section>
        <h2>Last check</h2>
        <dl class="lines">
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
        <p class="note">Only peers that answered count toward the copies.</p>
      </section>
    </div>
  </main>
</Shell>

<style>
  main {
    flex: 1;
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    align-content: start;
    gap: 1rem;
    box-sizing: border-box;
    width: min(100%, 64rem);
    margin: 0 auto;
    padding: min(11vh, 6rem) 1.5rem 3rem;
  }

  h1 {
    margin: 0;
    font-size: clamp(1.9rem, 5vw, 3.2rem);
    font-weight: 600;
    line-height: 1.1;
    text-align: center;
  }

  .checked {
    margin: 0 0 1.25rem;
    color: var(--muted);
    text-align: center;
  }

  section,
  .figures {
    padding: 1.2rem 1.4rem;
    border-radius: 1rem;
    background: #231713b8;
    box-shadow:
      inset 0 1px #ffffff30,
      inset 0 0 0 1px #ffffff14;
  }

  h2 {
    margin: 0;
    font-size: 1.25rem;
    font-weight: 600;
  }

  p {
    margin: 0.3rem 0 0;
    color: var(--muted);
  }

  dl,
  dd {
    margin: 0;
  }

  dt {
    color: var(--muted);
  }

  .figures {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    text-align: center;
  }

  .figures div {
    display: flex;
    flex-direction: column-reverse;
  }

  .figures div + div {
    border-left: 1px solid #ffffff1f;
  }

  .figures dd {
    font-size: 2.8rem;
    font-weight: 600;
    line-height: 1.15;
  }

  .healthy {
    --state: var(--green);
  }

  .vulnerable {
    --state: var(--gold);
  }

  .critical {
    --state: var(--orange);
  }

  .seedless {
    --state: var(--red);
  }

  .share {
    display: flex;
    gap: 2px;
    height: 1rem;
    margin: 1rem 0;
    overflow: hidden;
    border-radius: 0.3rem;
    background: #ffffff14;
  }

  .share i {
    min-width: 4px;
    background: var(--state);
  }

  .health {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 0.75rem 1.25rem;
  }

  .health dt i {
    display: inline-block;
    width: 0.7rem;
    height: 0.7rem;
    margin-right: 0.5rem;
    border-radius: 0.2rem;
    background: var(--state);
  }

  .health small {
    display: block;
    margin-left: 1.2rem;
    font-size: 0.85rem;
    opacity: 0.85;
  }

  .health dd {
    margin-left: 1.2rem;
    font-size: 1.35rem;
    font-weight: 600;
  }

  .copies {
    margin-top: 1rem;
    padding-top: 0.8rem;
    border-top: 1px solid #ffffff14;
  }

  .pair {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 1rem;
  }

  .lines {
    margin-top: 0.6rem;
  }

  .lines div {
    display: flex;
    justify-content: space-between;
    gap: 1rem;
    padding-block: 0.3rem;
  }

  .lines div + div {
    border-top: 1px solid #ffffff14;
  }

  .lines dd {
    font-weight: 600;
    font-variant-numeric: tabular-nums;
  }

  .note {
    font-size: 0.85rem;
  }

  @media (max-width: 52rem) {
    main {
      padding: 2rem 1rem 3rem;
    }

    .health,
    .pair {
      grid-template-columns: minmax(0, 1fr);
    }

    .health div {
      display: flex;
      align-items: baseline;
      justify-content: space-between;
    }

    .health small {
      display: inline;
      margin-left: 0.3rem;
    }

    .health dd {
      font-size: 1rem;
    }

    .figures {
      padding-inline: 0.25rem;
    }

    .figures dt {
      font-size: 0.9rem;
    }

    .figures dd {
      font-size: 2rem;
    }
  }
</style>
