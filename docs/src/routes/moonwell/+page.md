---
title: Moonwell
description: "All-in-one modding framework for Warcraft III: Reforged."
---

<script>
import LinkCard from "#docs/LinkCard.svelte";
</script>

Moonwell is a C# modding framework and build toolchain for Warcraft III: Reforged. These docs cover Moonwell 0.26.0.

A project has a C# project file and a World Editor map saved as the `map.w3x/` folder. Keep terrain and placements in World Editor. Declare object data and gameplay in C#.

```powershell
dotnet tool install --global Moonwell.Cli
moonwell new MyMap
cd MyMap
moonwell run
```

The build validates the project's object declarations, compiles its gameplay code to Lua, and packs `build\MyMap.w3x`. The starter map creates a Champion with a custom Smite ability and a kill counter.

## Packages

`Moonwell.Objects` gives the template the core runtime and generated Warcraft III objects. Enable optional packages in the project when you need them, keeping the versions aligned with the CLI.

| For | Packages |
| --- | --- |
| Damage, stats, and spell templates | `Moonwell.Damage`, `Moonwell.Stats`, `Moonwell.Spells` |
| Terrain, pathing, and physics | `Moonwell.Terrain`, `Moonwell.Pathing`, `Moonwell.Procgen`, `Moonwell.Physics` |
| User interfaces and input | `Moonwell.Frames`, `Moonwell.Kit`, `Moonwell.Input` |
| AI and automated simulation | `Moonwell.AI`, `Moonwell.AI.Combat`, `Moonwell.Simulation` |

Explore the optional packages, build-time code, saves, and advanced examples in the [Moonwell project guide](https://github.com/wc3-dev/moonwell/blob/main/docs/guide.md).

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
