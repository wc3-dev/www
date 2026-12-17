---
title: Patch Notes
description: Browse Warcraft III patch notes for Reforged, The Frozen Throne, and Reign of Chaos.
---

<script>
import { patchSections } from "./patches";
</script>

Browse patch notes by edition. Each page links to its sources.

<div class="patch-index">

  {#each patchSections as section}
    <section>
      <h2>{section.title}</h2>
      <ul>
        {#each section.pages as patch}
          <li><a href={patch.href}>{patch.title}</a></li>
        {/each}
      </ul>
    </section>
  {/each}

</div>
