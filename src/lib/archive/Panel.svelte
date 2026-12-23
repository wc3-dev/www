<!--
  The panel that shows one of the archive's resources in full, with its downloads. Each of its labels is a link to the
  archive's page with that tag picked.
-->
<script lang="ts">
import { tick } from "svelte";
import Drawer from "#lib/finder/Drawer.svelte";
import Button from "#lib/ui/Button.svelte";
import {
  archive,
  type Details,
  formatSize,
  loadDetails,
  magnet,
  type Resource,
  sourceOf,
  thumbs,
} from "./catalog.ts";
import { health, healthNames } from "./swarm.ts";

interface Props {
  /** The ids of the previews that did not load. */
  broken: Set<string>;
  /** Tells how many seeds a resource has, once that is known. */
  seedsOf?: (resource: Resource) => number;
  /** Picks a label's tag, where that needs no other page. */
  onlabel?: (label: string) => void;
  onclose?: () => void;
}

let { broken, seedsOf, onlabel, onclose }: Props = $props();
let open = $state.raw<Resource>();
let details = $state.raw<Details>();
let drawer = $state<Drawer>();

export async function show(resource: Resource) {
  open = resource;
  details = undefined;
  loadDetails(resource).then(
    (loaded) => {
      if (open === resource) details = loaded;
    },
    () => {},
  );
  await tick();
  drawer?.show();
}

export function close() {
  drawer?.close();
}

function closed() {
  open = undefined;
  onclose?.();
}

function pick(event: MouseEvent, name: string) {
  if (!onlabel || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  onlabel(name);
}

function inside(held: Details["held"]): string {
  const names = {
    models: "model",
    textures: "texture",
    icons: "icon",
    maps: "map",
    other: "other file",
  };
  return Object.entries(held)
    .map(([kind, n]) => `${n} ${names[kind as keyof typeof names]}${n === 1 ? "" : "s"}`)
    .join(", ");
}

function date(day: string): string {
  return new Date(`${day}T00:00:00Z`).toLocaleDateString("en", {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}
</script>

{#snippet label(name: string)}
  <a
    href="/archive?tag={encodeURIComponent(name)}"
    title="Show all of these"
    onclick={(event) => pick(event, name)}>{name}</a
  >
{/snippet}

<Drawer title={open?.title} onclose={closed} bind:this={drawer}>
  {#if open}
    {#if open.thumb && !broken.has(open.id)}
      <img
        class="preview"
        src="{thumbs}/{open.id}.webp"
        width={open.thumb[0]}
        height={open.thumb[1]}
        alt="Preview of {open.title}"
      />
    {/if}

    <dl>
      {#if open.author}
        <div>
          <dt>{(details?.authors?.length ?? 1) > 1 ? "Authors" : "Author"}</dt>
          <dd>
            {#each details?.authors ?? [{ name: open.author }] as { name, url }, i}
              {i ? ", " : ""}{#if url}<a href={url} rel="noopener noreferrer">{name}</a>{:else}{name}{/if}
            {/each}
          </dd>
        </div>
      {/if}
      <div><dt>Category</dt><dd>{@render label(open.category)}</dd></div>
      {#if open.origin}
        <div><dt>From</dt><dd>{@render label(open.origin.name)}</dd></div>
      {/if}
      {#if open.style}
        <div><dt>Style</dt><dd>{@render label(open.style)}</dd></div>
      {/if}
      {#if open.setting.length}
        <div>
          <dt>Setting</dt>
          <dd>
            {#each open.setting as setting, i (setting)}
              {i ? ", " : ""}{@render label(setting)}
            {/each}
          </dd>
        </div>
      {/if}
      <div><dt>Contains</dt><dd>{open.holds.join(", ")}</dd></div>
      <div><dt>Size</dt><dd>{formatSize(open.size)}</dd></div>
      <div><dt>Added</dt><dd>{date(open.added)}</dd></div>
      <div><dt>Collection</dt><dd>{@render label(sourceOf(open.collection))}</dd></div>
      {#if seedsOf}
        {@const n = seedsOf(open)}
        <div>
          <dt>Seeds</dt>
          <dd class={health(n)}>{n.toLocaleString("en")} · {healthNames[health(n)][0]}</dd>
        </div>
      {/if}
      {#if details && inside(details.held)}
        <div class="wide"><dt>Files</dt><dd>{inside(details.held)}</dd></div>
      {/if}
      {#if open.tags.length}
        <div class="wide">
          <dt>Tags</dt>
          <dd class="tags">
            {#each open.tags as tag}
              {@render label(tag)}
            {/each}
          </dd>
        </div>
      {/if}
      <div class="wide">
        <dt>In the torrent</dt>
        <dd><code>{archive.name}/{open.collection}/{open.folder}</code></dd>
      </div>
    </dl>

    <Button href={magnet(open.first, open.count)} autofocus>
      Download {open.count === 1 ? "File" : `${open.count} Files`}
    </Button>

    {#if details?.description}
      <p class="description">{details.description}</p>
    {/if}

    {#if details}
      <table>
        <caption class="sr-only">Files</caption>
        <thead>
          <tr>
            <th scope="col">File</th>
            <th scope="col" class="number">Size</th>
            <th scope="col"><span class="sr-only">Download</span></th>
          </tr>
        </thead>
        <tbody>
          {#each details.files as [name, size], i}
            <tr>
              <td class="name">{name}</td>
              <td class="number">{formatSize(size)}</td>
              <td class="number">
                <a href={magnet(open.first + i)} aria-label="Download {name} alone">Only this</a>
              </td>
            </tr>
          {/each}
        </tbody>
      </table>
    {/if}
  {/if}
</Drawer>

<style>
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

  .preview {
    align-self: center;
    flex: none;
    width: auto;
    max-width: 100%;
    height: auto;
    max-height: 21rem;
    border-radius: 0.75rem;
    background: #2a201b;
  }

  a {
    color: var(--gold);
    text-decoration: none;
  }

  a:hover {
    text-decoration: underline;
  }

  .tags {
    display: flex;
    flex-wrap: wrap;
    gap: 0.35rem;
    margin-top: 0.25rem;
  }

  .tags a {
    padding: 0.2rem 0.6rem;
    border-radius: 0.45rem;
    background: #ffffff14;
    color: var(--text);
    text-decoration: none;
  }

  .tags a:hover {
    background: #ffffff2b;
  }

  /* Its line breaks are the author's own. */
  .description {
    margin: 0;
    overflow-wrap: anywhere;
    font-size: 0.95rem;
    white-space: pre-line;
  }

  code {
    font-family: ui-monospace, Consolas, monospace;
    font-size: 0.8rem;
  }

  table {
    width: 100%;
    border-collapse: collapse;
    font-size: 0.9rem;
  }

  th {
    padding: 0 0.5rem 0.4rem 0;
    color: var(--muted);
    font-weight: 400;
    text-align: left;
  }

  td {
    padding: 0.45rem 0.5rem 0.45rem 0;
    border-top: 1px solid var(--line);
    vertical-align: top;
  }

  .name {
    overflow-wrap: anywhere;
  }

  .number {
    padding-right: 0;
    padding-left: 0.5rem;
    text-align: right;
    white-space: nowrap;
    font-variant-numeric: tabular-nums;
  }
</style>
