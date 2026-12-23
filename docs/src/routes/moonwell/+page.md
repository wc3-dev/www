---
title: Moonwell
description: "All-in-one modding framework for Warcraft III: Reforged."
---

<script>
import LinkCard from "#docs/LinkCard.svelte";
</script>

## Guides

<div class="cards">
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
    description="React to each stage of a hit or heal, deal damage from code, and add barriers."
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

## Packages in development guides

<div class="cards">
  <LinkCard
    title="Frames"
    description="Panels, labels, buttons, and sliders on each player's screen."
    href="/moonwell/frames/"
  />
  <LinkCard
    title="UI kit"
    description="Windows, tabs, lists, shops, talent trees, and unit frames."
    href="/moonwell/ui-kit/"
  />
  <LinkCard
    title="Input"
    description="Mouse and keyboard for each player."
    href="/moonwell/input/"
  />
  <LinkCard
    title="Camera"
    description="Move, limit, and shake each player's camera, or have it follow a unit."
    href="/moonwell/camera/"
  />
  <LinkCard
    title="Spell templates"
    description="A bolt, a wave, a dash, a leap, a blast, a pulsing channel, a chain, and a summon."
    href="/moonwell/spell-templates/"
  />
  <LinkCard
    title="Stats"
    description="Bases, modifiers, and ready-made crit, evasion, block, and life steal."
    href="/moonwell/stats/"
  />
  <LinkCard
    title="Missiles & Physics"
    description="Missiles, knockback, and walls."
    href="/moonwell/physics/"
  />
  <LinkCard
    title="Terrain"
    description="Read and change the ground's height, tiles, pathing, and blight."
    href="/moonwell/terrain/"
  />
  <LinkCard
    title="Pathing"
    description="Where a unit fits, routes by size, building places, and mazing."
    href="/moonwell/pathing/"
  />
  <LinkCard
    title="Procedural Maps"
    description="Hills, tiles, trees, camps, and roads made from a seed."
    href="/moonwell/procedural-maps/"
  />
  <LinkCard
    title="AI"
    description="Brains, scoring, behaviour trees, marches, and squads."
    href="/moonwell/ai/"
  />
  <LinkCard
    title="Data Files & JSON"
    description="Typed data files, and JSON in the game."
    href="/moonwell/data-files/"
  />
  <LinkCard
    title="Melee Maps"
    description="The game's melee start and victory, with a race of your own."
    href="/moonwell/melee/"
  />
  <LinkCard
    title="Simulated Tests"
    description="Run the map's code on a fake of the game, faster than real time."
    href="/moonwell/simulation/"
  />
  <LinkCard
    title="Code at Build Time"
    description="C# that reads the map's files while the map builds."
    href="/moonwell/build-time/"
  />
</div>

## Reference

<div class="cards">
  <LinkCard
    title="C# in the Game"
    description="The C# the game's Lua cannot run, and what to write instead."
    href="/moonwell/csharp-in-the-game/"
  />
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

## About Moonwell

Moonwell is a C# modding framework and build toolchain for Warcraft III: Reforged. These docs cover Moonwell 0.70.1, the Public Beta.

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
| `Moonwell` | [Units, heroes, items, and components](/moonwell/components-and-reactions/), [abilities, buffs, and timers](/moonwell/abilities-buffs-and-timers/), [vectors, angles, and bounds](/moonwell/maths/), and the [analyzers](/moonwell/reference/diagnostics/) that check your code. |
| `Moonwell.Natives` | [Warcraft III's native functions and handle types](/moonwell/reference/objects-and-natives/#moonwellnatives) in C#. |
| `Moonwell.Objects` | [The game's standard objects](/moonwell/objects/) as classes to inherit. |
| `Moonwell.Maths` | [Easing, polygons, raycasts, routes, and ballistics](/moonwell/maths/). |
| `Moonwell.Damage` | [Reactions to each stage of a hit or heal](/moonwell/damage/), and barriers that absorb damage. |
| `Moonwell.Interactions` | [Auras, gizmos, and finding what is nearby](/moonwell/interactions/). |
| `Moonwell.Areas` | [Parts of the map that units enter and leave](/moonwell/areas/). |
| `Moonwell.Cli` | [The `moonwell` command](/moonwell/reference/cli-and-build/). |

A new project references `Moonwell.Objects`, which brings `Moonwell` and `Moonwell.Natives` with it. Its project file lists the other packages as comments to turn on. Keep every Moonwell package in a project at the same version.

## Packages in development

The packages are ready to use, but their design can still change between versions such as 0.70 and 0.71.

| Package | What it gives you |
| --- | --- |
| `Moonwell.Frames` | [Panels, text, images, buttons, and sliders](/moonwell/frames/) on each player's screen. |
| `Moonwell.Kit` | [Windows, tabs, lists, shops, talent trees, and unit frames](/moonwell/ui-kit/) made on Frames. |
| `Moonwell.Input` | [Each player's mouse and keyboard](/moonwell/input/). |
| `Moonwell.Camera` | [Each player's camera](/moonwell/camera/), and cameras that follow a unit. |
| `Moonwell.Spells` | [Ready spells to inherit](/moonwell/spell-templates/): a bolt, a wave, a dash, a leap, a blast, a pulsing channel, a chain, and a summon. |
| `Moonwell.Stats` | [Stats with modifiers](/moonwell/stats/), and ready-made crit, evasion, block, resistance, and life steal. |
| `Moonwell.Physics` | [Missiles, knockback, and walls](/moonwell/physics/). |
| `Moonwell.Terrain` | [The ground's height, slope, and pathing, and changes to the ground](/moonwell/terrain/). |
| `Moonwell.Pathing` | [Where a unit fits, routes by size, building places, and mazing](/moonwell/pathing/). |
| `Moonwell.Procgen` | [Ground, trees, camps, and roads made from a seed](/moonwell/procedural-maps/). |
| `Moonwell.AI`, `Moonwell.AI.Combat` | [Brains, scoring, behaviour trees, marches, squads, and units that fight along a route](/moonwell/ai/). |
| `Moonwell.Json` | [JSON in the game, and typed data files](/moonwell/data-files/). |
| `Moonwell.Melee` | [The game's melee start and victory](/moonwell/melee/). |
| `Moonwell.Simulation` | [Tests that run the map's code on a fake of the game](/moonwell/simulation/). |
| `Moonwell.BuildTime` | [C# that runs while the map builds](/moonwell/build-time/). |

[C# in the game](/moonwell/csharp-in-the-game/) lists what the game's Lua cannot run, which applies to every package.
