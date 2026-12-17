<script lang="ts">
import { formatPatchDate, type PatchMetadata } from "../routes/patches";

let { release }: { release: PatchMetadata } = $props();
</script>

<dl aria-label="Release details">
  <div><dt>Edition</dt><dd>{release.edition}</dd></div>
  <div>
    <dt>Release date</dt>
    <dd>
      <time datetime={release.released}>{formatPatchDate(release.released)}</time>
      {#if release.releaseTime} · <time datetime={release.releaseTime}>{release.releaseTime}</time>{/if}
    </dd>
  </div>
  {#if release.build}<div><dt>Build</dt><dd>{release.build}</dd></div>{/if}
  {#if release.ptr}
    <div><dt>PTR release</dt><dd><time datetime={release.ptr}>{formatPatchDate(release.ptr)}</time></dd></div>
  {/if}
  {#if release.netEase}
    <div>
      <dt>NetEase release</dt>
      <dd>
        {#if release.netEase === "skipped"}Skipped
        {:else}<time datetime={release.netEase}>{formatPatchDate(release.netEase)}</time>{/if}
      </dd>
    </div>
  {/if}
</dl>

<style>
  dl {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 8.5rem), 1fr));
    gap: .75rem 1rem;
    margin: 0 0 1.5rem;
    padding: .8rem 1rem;
    border: 1px solid var(--line);
    border-radius: .4rem;
    background: var(--surface);
    line-height: 1.4;
  }
  dt { color: var(--muted); font-size: .8rem; }
  dd { margin: .15rem 0 0; font-weight: 600; }
</style>
