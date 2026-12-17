---
title: Moonwell
description: "All-in-one modding framework for Warcraft III: Reforged."
---

<script>
import LinkCard from "#docs/LinkCard.svelte";
</script>

Moonwell is a C# modding framework and build toolchain for Warcraft III: Reforged. These docs cover Moonwell 0.67.0.

A project has a C# project file and a World Editor map saved as the `map.w3x/` folder. Keep terrain and placements in World Editor. Declare object data and gameplay in C#.

```powershell
dotnet tool install --global Moonwell.Cli
moonwell new MyMap
cd MyMap
moonwell run
```

The build validates the project's object declarations, compiles its gameplay code to Lua, and packs `build\MyMap.w3x`. The starter map creates a Champion with a custom Smite ability and a kill counter.

## Core packages

The design of these packages is settled. A change that breaks maps is rare and comes with instructions.

| Package | What it gives you |
| --- | --- |
| `Moonwell` | [Units, heroes, items, and components](/moonwell/components-and-reactions/), [abilities, buffs, and timers](/moonwell/abilities-buffs-and-timers/), and the [analyzers](/moonwell/reference/diagnostics/) that check your code. |
| `Moonwell.Natives` | [Warcraft III's native functions and handle types](/moonwell/reference/objects-and-natives/#moonwellnatives) in C#. |
| `Moonwell.Objects` | [The game's standard objects](/moonwell/objects/) as classes to inherit. |
| `Moonwell.Maths` | [Vectors, angles, easing, shapes, and raycasts](/moonwell/maths/). |
| `Moonwell.Damage` | [Reactions to each stage of a hit or heal](/moonwell/damage/). |
| `Moonwell.Interactions` | [Auras, gizmos, and finding what is nearby](/moonwell/interactions/). |
| `Moonwell.Areas` | [Parts of the map that units enter and leave](/moonwell/areas/). |
| `Moonwell.Cli` | [The `moonwell` command](/moonwell/reference/cli-and-build/). |

A new project references `Moonwell.Objects`, which brings `Moonwell` and `Moonwell.Natives` with it. Its project file lists the other packages as comments to turn on. Keep every Moonwell package in a project at the same version.

## Packages in development

These are ready to use, and their design can still change between versions.

| For | Packages |
| --- | --- |
| Stats and spell templates | `Moonwell.Stats`, `Moonwell.Spells` |
| Terrain, pathing, and physics | `Moonwell.Terrain`, `Moonwell.Pathing`, `Moonwell.Procgen`, `Moonwell.Physics` |
| User interfaces and input | `Moonwell.Frames`, `Moonwell.Kit`, `Moonwell.Input` |
| AI and automated tests | `Moonwell.AI`, `Moonwell.AI.Combat`, `Moonwell.Simulation` |
| Melee rules, JSON, and build-time code | `Moonwell.Melee`, `Moonwell.Json`, `Moonwell.BuildTime` |

The [Moonwell project guide](https://github.com/wc3-dev/moonwell/blob/main/docs/guide.md) covers them in full.

## Guides

<div class="cards">
  <LinkCard
    title="Features"
    description="Explore Moonwell's build tools, gameplay systems, UI, AI, and testing."
    href="/moonwell/features/"
  />
  <LinkCard
    title="Getting Started"
    description="Install the CLI, create a map, and try the Champion template."
    href="/moonwell/getting-started/"
  />
  <LinkCard
    title="Project & World Editor"
    description="Project folders, map settings, custom assets, and saving built objects back to World Editor."
    href="/moonwell/project-and-editor/"
  />
  <LinkCard
    title="Objects"
    description="Declare units, heroes, items, abilities, buffs, destructables, doodads, and upgrades as C# classes."
    href="/moonwell/objects/"
  />
  <LinkCard
    title="Actors, Components & Reactions"
    description="Attach state and reaction hooks to units, items, destructables, players, and the game."
    href="/moonwell/components-and-reactions/"
  />
  <LinkCard
    title="Abilities, Buffs & Timers"
    description="React to casts, apply timed and ticking buffs, schedule timers, and manage lifetimes with scopes."
    href="/moonwell/abilities-buffs-and-timers/"
  />
  <LinkCard
    title="Multiplayer"
    description="Run machine-local code with Local.For and catch desyncs as compile errors."
    href="/moonwell/multiplayer/"
  />
</div>

## Core package guides

<div class="cards">
  <LinkCard
    title="Damage & Healing"
    description="React to each stage of a hit or heal, and deal damage from code."
    href="/moonwell/damage/"
  />
  <LinkCard
    title="Interactions & Finding"
    description="Build auras and gizmos, and find nearby units, items, and destructables."
    href="/moonwell/interactions/"
  />
  <LinkCard
    title="Areas"
    description="Run code when units enter, stay in, and leave a part of the map."
    href="/moonwell/areas/"
  />
  <LinkCard
    title="Maths"
    description="Vectors, angles, easing, shapes, and raycasts."
    href="/moonwell/maths/"
  />
</div>

## Reference

<div class="cards">
  <LinkCard
    title="CLI & Build"
    description="Commands, flags, build pipeline steps, development vs. release builds, and error logs."
    href="/moonwell/reference/cli-and-build/"
  />
  <LinkCard
    title="Runtime API"
    description="Core runtime types, component reactions, and lifetime scopes."
    href="/moonwell/reference/runtime-api/"
  />
  <LinkCard
    title="Objects & Natives API"
    description="Generated object classes, object IDs, typed fields, and native bindings."
    href="/moonwell/reference/objects-and-natives/"
  />
  <LinkCard
    title="Diagnostics & Errors"
    description="Analyzer rules, build validations, runtime logs, and debug diagnostics."
    href="/moonwell/reference/diagnostics/"
  />
</div>
