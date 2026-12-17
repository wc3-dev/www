---
title: Moonwell Features
description: Build Warcraft III gameplay with reusable C# components, test it in .NET, and bring existing maps along.
---

Moonwell is an open-source C# framework for Warcraft III: Reforged. Attach **components** to give units new behavior, track a player's progress, or run the rules of a match. Keep building terrain and placing objects in World Editor. Moonwell packages it all into a playable map.

<div id="gameplay-code-with-components-reactions-and-scopes"></div>

<div id="gameplay-runs-on-actors-reactions-and-scopes"></div>

## Gameplay is built from components

### Reuse behavior across objects

The starter map’s Champion is a Paladin that casts Smite. When it kills a Footman, it prints its kill tally and restores 10% of its maximum life, up to full health. That rule lives in `Heroes/KillCounter.cs`.

```csharp
using Moonwell;

public sealed class KillCounter : UnitComponent
{
    private int kills;

    public override void OnKill(Unit killedUnit)
    {
        kills++;
        Unit.Owner.Print("Kills: " + kills);
        Unit.Life += Unit.MaxLife * 0.1f;
    }
}
```

The Champion gets the rule through `Components.Add(new KillCounter())` in `Champion.cs`. Give it to a Footman during play with `footman.Add(new KillCounter())`. The Footman has its own kill count. The same component can start on several unit types or be added and removed as the map changes.

Try the starter map on Windows with the .NET 10 SDK and a current Warcraft III: Reforged installation. Cast Smite, score a kill, and watch the Champion regain life.

```powershell
dotnet tool install --global Moonwell.Cli
moonwell new MyArena
cd MyArena
moonwell run
```

## The runtime has a game host and a test host

### Run map logic in .NET with a simulated game world

The same `KillCounter` can run in a .NET test. Here a wounded Footman scores a kill and the test checks exactly how much life it gets back. The damage goes through Moonwell and fires the component’s `OnKill` reaction. Changing the heal in `KillCounter.cs` changes the behavior this test exercises.

Put the test in an xUnit project that references the starter map project and `Moonwell.Simulation` 0.67.0. If the test project already has an assembly-level xUnit configuration, set `DisableTestParallelization` there. Each simulation start replaces the runtime world in its process.

```csharp
using Moonwell;
using Moonwell.Objects;
using MyArena.Heroes;
using Xunit;

[assembly: CollectionBehavior(DisableTestParallelization = true)]

public sealed class KillCounterTests
{
    [Fact]
    public void AFootmanWithKillCounterRecoversTenPercentOfItsMaximumLife()
    {
        var sim = Simulation.Start(seed: 7);
        var guard = Unit.Create<Human.Units.Footman>(Player.One, 0f, 0f, Game.Instance);
        var enemy = Unit.Create<Human.Units.Footman>(Player.Two, 100f, 0f, Game.Instance);
        guard.Add(new KillCounter());
        guard.Life = guard.MaxLife * 0.5f;
        float lifeBeforeKill = guard.Life;

        guard.Damage(enemy, 10_000f);
        sim.Run(0.02f);

        Assert.False(enemy.IsAlive);
        Assert.Equal(lifeBeforeKill + guard.MaxLife * 0.1f, guard.Life, precision: 2);
    }
}
```

Inside the runtime, a world interface supplies game operations. Warcraft III uses a native implementation, and `Moonwell.Simulation` installs a fake world for .NET tests. That lets your own C# components, reactions, timers, damage, stats, and AI execute in a test. Start with an empty world or with the map's settings and startup components, seat players, create units from their object data, and advance a fight. A repeatable seed and controlled inputs let you rerun the same scenario after changing a balance value or an AI rule.

Tests can assert which orders a brain chose, which units survived, when a transition happened, what a player file contains, or what text a frame shows. The simulated world also supports testing frame visibility and clicks for a specific player, chat interactions, and supported area and combat behavior. `Simulation.Start<TMap>()` starts the map's declared components and slots. Create the units your test needs explicitly, including any that World Editor places in the playable map. Simulated units walk, chase, and fight by their object data, missiles from `Moonwell.Physics` fly, and the map's own pathing applies once the map has been built. The simulator does not play what a stock ability does by itself, such as Storm Bolt's damage and stun, so check those and everything visual in Warcraft III. [Simulation guide](https://github.com/wc3-dev/moonwell/blob/main/docs/guide/simulation.md#fast-simulation)

## Find features for your map

- **Build a hero or RPG.** [Create spells and buffs](#spells-buffs-weapons-and-summons), [design stats and combat](#combat-stats-and-progression), and [save character progress](#keep-progress-and-preferences-across-games).
- **Build a strategy or arena map.** [Manage training, research, and victory](#handle-construction-resources-research-and-victory-in-code), [give squads orders](#start-with-combat-brains-and-coordinated-squads), and [build objectives and HUDs](#custom-ui-player-input-and-storytelling).
- **Move an existing map to C#.** [Import the map and add a component](#add-c-to-a-map-you-already-have), [keep using World Editor](#keep-using-world-editor-and-bring-existing-maps-along), and [catch multiplayer mistakes at build time](#draw-a-clear-line-around-machine-local-work).

## Moonwell's architecture

| Building block | What it gives a map maker |
| --- | --- |
| **Components** | Attach reusable behavior and state to the game, a player, a unit, an item, or a destructable. |
| **Reactions and scopes** | Respond to events on the relevant actor or component and give timers, effects, and other work an explicit lifetime. |
| **Source project and build** | Put game rules in C# and use World Editor for terrain and placements. The CLI turns both into one playable `.w3x`. |
| **Typed object declarations** | Give Warcraft III objects stable IDs, inherited data, and runtime classes you can reference from the rest of the map. |
| **Synchronized execution** | Make per-player work explicit in code and catch common multiplayer mistakes during the build. |
| **Native and simulated worlds** | Run map logic in Warcraft III, and drive supported behavior directly from a .NET test. |
| **Packages on the same core** | Add systems such as spells, AI, or UI as needed and compose them with the same actors and lifetimes. |

A component is a C# class with its own state and lifecycle. The base class determines where you can attach it. `UnitComponent` follows a unit, `ItemComponent` follows an item, and `GameComponent` and `PlayerComponent` can handle rules at the game or player level. Start a unit with components in its declaration, or attach and remove components during play as its role changes. `OnAdded` and `OnRemoved` give a component places to do setup and cleanup.

Reactions give that behavior an entry point. A unit component can handle its unit's `OnKill`, while a game component can use `OnUnitDied` for a match-wide rule. Object classes can also override their own reactions. The analyzer catches hook signatures that would never run, and the runtime reports a failed reaction so it can continue dispatching.

These examples target Moonwell 0.67.0. The [core packages](/moonwell/#core-packages) have a settled design. The others are ready to use and can still change between versions. Map code targets the C# 13 features that translate to the game's Lua runtime. The examples use `Moonwell` and import `Moonwell.Objects` where they name standard game objects. [Getting Started](/moonwell/getting-started/)

## Tie temporary work to the thing that should end it

A scope defines how long a piece of gameplay work should exist. An actor, component, buff, or cast can hold timers, effects, and other objects. Ending the holder ends its children. The lifetime can follow the thing that explains why the work exists, such as a channel, an item being carried, or a round.

A respawn timer can live on a round or the game after the original unit goes away. An item bonus can be held by the item's carry scope, so a drop ends the bonus granted by that particular item.

This game component holds a temporary guard. Ending the component ends the guard’s scope and removes the guard.

```csharp
using Moonwell;
using Moonwell.Objects;

public sealed class GuardRound : GameComponent
{
    public override void OnGameStart()
    {
        var player = Player.One;
        Unit.Create<Human.Units.Footman>(
            player, player.StartX, player.StartY, this);
        After(90f, End);
    }
}
```

In an item’s `OnPickedUp` reaction, use the carry as the lifetime of a bonus.

```csharp
carrierUnit.Add(new Haste(), heldBy: Carry);
```

<div id="c-and-world-editor-in-one-workflow"></div>

## From source files to a playable map

### A map you can work on as a software project

Your project contains two kinds of source. World Editor supplies the terrain and placed objects in `map.w3x/`. The C# project supplies map settings, object declarations, and gameplay. Asset and data folders can add inputs to the same build. A team can review a spell change in C# and keep editing the terrain in World Editor.

When you build, Moonwell compiles the C# with its analyzer, evaluates the map's settings and declared object fields, and generates the runtime entry point and object registrations. CSharp.lua compiles the map's C# and the sources of its referenced Moonwell packages to Lua. The build stages the Lua, object files, and assets together in a playable Warcraft III archive.

Keep the editable map and the generated archive in separate folders. The project file and map source go alongside the gameplay code.

```text
MyArena/
├── MyArena.csproj
├── Map.cs
├── Heroes/
│   ├── Champion.cs
│   └── Smite.cs
├── map.w3x/
│   ├── war3map.w3i
│   └── war3map.w3e
└── build/
    └── MyArena.w3x
```

## Add C# to a map you already have

Import a copy of your map to start with its terrain and placements. For a supported map script, Moonwell puts the existing trigger code in `lua/old_map.lua`, converting JASS to Lua when needed. The generated `OldScript` component calls the imported initialization functions at game start. Here is how you can add a new rule to that setup.

```powershell
moonwell import ".\\OldSiege.w3x" Siege
cd Siege
moonwell run
```

Check that the imported map starts as expected. Then add `ReinforcementBonus.cs` in the project root. It gives the first player 100 gold one minute into the match.

```csharp
using Moonwell;

namespace Siege;

public sealed class ReinforcementBonus : GameComponent
{
    public override void OnGameStart()
    {
        After(60f, () =>
        {
            Player.One.Gold += 100;
            Player.One.Print("Reinforcements funded: +100 gold.");
        });
    }
}
```

Add the second line below to the existing `Settings` constructor in `Map.cs`. Keep the generated `OldScript` registration.

```csharp
Components.Add(new OldScript());
Components.Add(new ReinforcementBonus());
```

Run `moonwell run` again and check for the gold and the message. Once you have tested a trigger's C# replacement, remove the old trigger's registration and code from the imported Lua so the rule runs once. [Import details and limitations](#keep-using-world-editor-and-bring-existing-maps-along)

<div id="multiplayer-checks-where-you-write-the-code"></div>

## Multiplayer is part of the programming model

### Draw a clear line around machine-local work

At runtime, Warcraft III runs gameplay on each participating machine. `Local.For` marks work that can differ for one player, such as localized text or how a frame appears. The analyzer checks for shared gameplay changes inside the block and machine-local reads outside it. It follows supported calls, constructors, callbacks, and captured state, so moving a write into a helper can still produce a diagnostic.

Library authors can mark machine-local or local-safe APIs, and Moonwell exposes explicit suppression tools for exceptional cases. Builds can report where checks were switched off. Development builds also report certain game changes that reach a local block at runtime.

A shrine reward needs to show the unit's localized name to its owner and restore 20 life. Putting both in `Local.For` would apply the heal on just one machine.

```csharp
using Moonwell;

public static class Shrine
{
    public static void Claim(Unit unit)
    {
        var player = unit.Owner;
        Local.For(player, () =>
        {
            player.Print(unit.Name + " claimed the shrine.");
            unit.Life += 20f;
        });
    }
}
```

Moonwell 0.67.0 reports `MW0001` when you build.

```text
Shrine.cs(11,13): error MW0001: 'Unit.Life' is set, which may change game state ([LocalSafe] on a property covers its getter only); inside Local.For it runs on one machine only, which desyncs the game
```

Move the heal outside `Local.For` so every client applies it. The message still uses the owner’s language.

```csharp
using Moonwell;

public static class Shrine
{
    public static void Claim(Unit unit)
    {
        var player = unit.Owner;
        unit.Life += 20f;
        Local.For(player, () => player.Print(unit.Name + " claimed the shrine."));
    }
}
```

### Make synchronized code easier to review

The analyzer also checks the behavior of code run by all players. A `Dictionary` keeps insertion order by default, and `OrderedMap` and `OrderedSet` always do. Checks cover unordered iteration, unseeded random generators, local-only handle identifiers, unsafe Blizzard helpers, and numeric or C# forms that the Lua runtime can't carry safely. A scope can share a supported value read on one player's machine before gameplay uses it on all clients. [Multiplayer](/moonwell/multiplayer/) · [Diagnostics & Errors](/moonwell/reference/diagnostics/)

Keep player scores in insertion order. Use `Share` on a scope when the value you want to use comes from one player’s machine.

```csharp
var score = new OrderedMap<Player, int>();
score[Player.One] = 3;
score[Player.Two] = 5;

foreach (var entry in score)
{
    Game.Print("Slot " + entry.Key.Slot + ": " + entry.Value);
}

Game.Instance.Share(Player.One, () => RealTime.LocalNow.Hour, hour =>
{
    Game.Print("Player One's local hour is " + hour);
});
```

<div id="object-data-as-typed-reusable-c"></div>

## Object declarations connect the build and runtime

### Inherit from the game objects you already know

`Moonwell.Objects` exposes Warcraft III's standard units, abilities, buffs, heroes, items, upgrades, destructables, and doodads as C# classes. Derive a new type from one of them and set the fields you want to change on `Default` in its constructor. The build evaluates those declarations against the map's selected balance settings and writes Warcraft III object data.

The generated registrations associate object IDs with the runtime classes. When Moonwell creates or wraps a unit of a registered type, it can use the same class that declared the unit's fields. A hero's abilities, related components, and event overrides can therefore be followed through ordinary C# references. Fields have editor names and IDs, choices use enums or flags, and typed lists, `Levels`, and `PerLevel` capture relationships and level values in code.

The starter Champion inherits a Paladin’s fields, swaps one ability, and starts with a component.

```csharp
using Moonwell;
using Moonwell.Objects;

[ObjectId("H001")]
public sealed class Champion : Human.Units.Paladin
{
    public Champion()
    {
        Default.Name = "Champion";
        Default.MaxLife += 200;
        Default.HeroAbilities.Replace<Human.Abilities.HolyLight, Smite>();
        Components.Add(new KillCounter());
    }
}
```

### Stable IDs, replacements, and declared defaults

Object IDs connect the data in the map to the classes used at runtime. A new Object Editor declaration requires an explicit four-character `[ObjectId]`. Keeping it when you rename the C# class preserves the map's references to that object. `[Replaces]` associates your declaration with an existing standard ID, so uses of that type pick up its new definition. A new buff declared as Object Editor data also requires a separate `Carrier` ability ID. A replaced standard buff needs one only when your own code applies it and should show its icon. A gameplay-only class derived directly from `Buff`, such as the `Burn` below, needs neither ID.

Units, heroes, and items expose read-only declared defaults separately from live values. That gives tooltips and gameplay code a way to ask what a type starts with while runtime APIs report what the current unit or item actually has. Moonwell also exposes raw ID conversion and game lookups for names and icons where the engine supports them.

An explicit ID gives the veteran its own identity. The replacement class changes the stock Footman wherever it appears.

```csharp
using Moonwell;
using Moonwell.Objects;

[ObjectId("h009")]
public sealed class Veteran : Human.Units.Footman
{
    public Veteran() => Default.MaxLife += 125;
}

[Replaces]
public sealed class StockFootman : Human.Units.Footman
{
    public StockFootman() => Default.MaxLife += 25;
}
```

During play, read the configured maximum and the live unit’s current life separately.

```csharp
var unit = Unit.Create<Veteran>(player, x, y, Game.Instance);
float configuredLife = Unit.DefaultOf<Veteran>().MaxLife;
float currentLife = unit.Life;
```

## Optional packages share the core

Add the packages the map uses at the project level. Game-side packages supply C# sources for the Lua build, and the build generates the installation code for systems that need it. For example, the stats package can affect hits through the damage package, while both work with units and scopes from the core runtime. The simulation package belongs in the .NET test project.

The template supplies `Moonwell.Objects`. These references add the damage and stats systems to the map. Use the same version for the CLI and the project's Moonwell packages.

```xml
<ItemGroup>
  <PackageReference Include="Moonwell.Objects" Version="0.67.0" />
  <PackageReference Include="Moonwell.Damage" Version="0.67.0" />
  <PackageReference Include="Moonwell.Stats" Version="0.67.0" />
</ItemGroup>
```

## Build and editor workflows in practice

### A runnable starter project and a repeatable build

`moonwell build` creates the archive. `moonwell run` builds and launches Warcraft III with it. `moonwell watch` rebuilds when project files change, and `watch --run` closes the game it launched before rebuilding and launches the new archive when the build succeeds. Builds of the same project wait for each other, which helps when a watch and an explicit build overlap.

Choose a development build for readable Lua and debug tools, or `--release` for a release build. The CLI shows named build steps, timings, file and line diagnostics, and a full log with `--verbose`. It can list declared objects with `moonwell objects`, change the size of the ground with `moonwell resize`, and clear generated output with `moonwell clean`. [CLI & Build](/moonwell/reference/cli-and-build/)

The [starter commands above](#reuse-behavior-across-objects) install the CLI and launch the generated map.

Run a watch while iterating. When you need the release archive, stop the watch and run the release build.

```powershell
moonwell watch --run
# After stopping the watch with Ctrl+C:
moonwell build --release --verbose
```

### Keep using World Editor and bring existing maps along

Use World Editor to place objects that you declare in C#. With the editor closed, `moonwell objects --to-map` writes the generated object files, assets, and import list back into the editable map. A hero defined in C# can then appear in World Editor with its model and icon. The next build keeps that placement and applies the current C# object declaration.

`moonwell import` can start a project from a `.w3x`, a `.w3m`, or a map folder. It keeps existing map data, imports supported custom objects, and can carry over the old script as a Lua library, converting JASS on import. That gives a map maker a place to move triggers to C# one at a time. If object conversion fails, the importer can leave those definitions in the map's object files. A separate terrain import previews changes before writing and can optionally bring the source map's doodads and destructables with it.

Put Lua libraries in `lua/` and the build links them before the map code. LuaLS annotations give the generated C# bindings information about functions, global values, types, and optional arguments. `Moonwell.Natives` also gives C# bindings for Warcraft III functions and native handles. [Project & World Editor](/moonwell/project-and-editor/) · [Moonwell guide to old maps](https://github.com/wc3-dev/moonwell/blob/main/docs/guide/old-maps.md#old-maps)

Import a map into a project, then write its built object data into the editor source before opening it in World Editor.

```powershell
moonwell import ".\OldSiege.w3x" Siege
cd Siege
moonwell objects
# Close World Editor before writing the generated files.
moonwell objects --to-map
```

From inside the destination project, preview which terrain, doodads, and destructables the import would replace. Omit `--doodads` to preview the ground alone. Add `--write` to apply the previewed import.

```powershell
moonwell import "..\OtherTerrain.w3x" --terrain --doodads
```

LuaLS annotations on a function in `lua/rewards.lua` give Moonwell the types it needs for a C# call.

```lua
Rewards = {}

---@param waves integer
---@return integer
function Rewards.gold(waves)
    return waves * 50
end
```

```csharp
int gold = Lua.Rewards.gold(3);
```

## Map settings and placed objects

Map-level declarations set up the scenario, while generated placement members let gameplay find specific parts of the scene.

### Configure the scenario in source

A `Map` declaration can set the name, author, description, recommended players, starting game and player components, and the game data set and version. It can also configure fixed slots, teams, alliances, shared vision or control, and start locations, or open the lobby with `Slots.Open(4)`. Settings that you leave to the source map remain available to edit in World Editor.

The same declaration can set loading-screen images and text, camera bounds, lighting, sound environment, and ambient sounds. This makes changes to the presentation and setup reviewable alongside gameplay code.

This map declares two teams, sets a starting slot on each, and supplies a loading screen from a project asset.

```csharp
using Moonwell;

public sealed class Arena : Map
{
    public static readonly Team West = new("West") { SharedVision = true };
    public static readonly Team East = new("East") { SharedVision = true };

    public Arena()
    {
        Name = "Gate Siege";
        RecommendedPlayers = "2";
        Slots.Add(
            new Slot(0, West, Controller.User),
            new Slot(1, East, Controller.User, Race.Orc));
        LoadingScreen = new LoadingScreen(@"loading\Siege.png")
        {
            Title = "Gate Siege",
            Text = "Hold until the final wave.",
        };
    }
}
```

### Access editor placements by name in C#

The build generates `Placed` members for World Editor's units, items, non-tree destructables, regions, cameras, and sounds. Use `Destructable.Named` for a named tree. Use those generated members in C# to refer to the things already in the map. A reference to a placement that was removed can become a compile error. Placed objects can take part in the same Moonwell reactions and component systems as objects created from code. [Moonwell guide to placed things](https://github.com/wc3-dev/moonwell/blob/main/docs/guide/components.md#placed-things)

With a region named `Spawn Left` and a placed sound named `Intro`, the build generates the members used here.

```csharp
var spawn = Placed.Regions.Spawn_Left;
Unit.Create<Human.Units.Footman>(
    Player.One, spawn.CenterX, spawn.CenterY, Game.Instance);
Placed.Sounds.Intro?.Play();
```

## Object tooltips and authoring checks

The build can use the object data it evaluates to keep descriptions in sync and report mistakes before the map runs.

### Tooltips that follow your numbers

Tooltips can read the values that the build writes into the ability. `Describe` generates ability, purchase, or upgrade text from fields in your declaration. A spell can show the damage for its current level, list all levels in the learn tooltip, and include relevant mana, cooldown, range, area, or duration lines. Updating the field relays that change to the description on the next build.

This Smite declaration uses the spell’s damage field in its tooltip and includes a cooldown line.

```csharp
using Moonwell;
using Moonwell.Objects;

[ObjectId("A001")]
public sealed class Smite : Human.Abilities.StormBolt
{
    public Smite()
    {
        Default.Name = "Smite";
        Default.Damage = Levels(75f, 150f, 225f);
        Default.Describe("Smite",
            tip => $"Deals {tip[Default.Damage]} damage and stuns the target.",
            TipLines.Cooldown);
    }
}
```

### Catch object mistakes before opening the map

The build checks field ranges, value types, IDs, object references, and tooltip placeholders. It can flag overlapping command-card positions or hotkeys, abilities sharing an order, command cards with too many buttons, and unused declarations. Source locations point back to the C# that needs attention. Intentional exceptions such as `[BeyondLimits]`, `[AllowClash]`, and `[AllowUnused]` identify the object or field that is meant to depart from the normal checks. [Objects guide](/moonwell/objects/) · [Objects & Natives API](/moonwell/reference/objects-and-natives/)

This declaration deliberately sets a field above its World Editor limit. The build points to the object, the specific field, and its allowed range.

```csharp
using Moonwell;
using Moonwell.Objects;

[ObjectId("h010")]
public sealed class Giant : Human.Units.Footman
{
    public Giant() => Default.MaxLife = 600000;
}
```

```text
Heroes/Giant.cs(7,41): error MW0009: Giant.MaxLife is 600000; Hit Points Maximum (Base) (uhpm) allows 1 to 500000; [BeyondLimits] goes past it
```

## Units, players, and Warcraft III systems

The runtime wraps Warcraft III units, items, and players, so common game systems can use the same reactions as custom gameplay.

### Make unit and item behavior part of the map's rules

Use runtime APIs for movement, orders, health, mana, targeting, inventory, and hero progression. React to orders, hero level gains, skill learning, item pickup and drop, destructable death or repair, and transport loading and unloading. The runtime can keep a unit's original C# behavior when its game type changes through a morph or building upgrade.

Use `[Pooled]` for units you remove alive and create again, such as guards dismissed between rounds. A unit killed in combat cannot return to the pool. Heroes, illusions, summoned units, loaded units, and occupied transports are also ineligible. On reuse Moonwell puts back what your code changed through its members, such as life, scale, abilities, items, buffs, and stats. A unit with a change it cannot put back, such as a tint, is removed and not kept. Undo changes made with raw natives in `OnLeave`.

Mark a wave unit for reuse. The runtime can return an eligible pooled instance when the next wave calls `Unit.Create<WaveGuard>()`.

```csharp
using Moonwell;
using Moonwell.Objects;

[Pooled]
[ObjectId("h020")]
public sealed class WaveGuard : Human.Units.Footman
{
    public WaveGuard() => Default.MaxLife += 50;
}
```

A transport can react when a unit comes aboard. This component can be attached to a transport with `Add`.

```csharp
public sealed class FerryNotice : UnitComponent
{
    public override void OnCargoLoaded(Unit loadedUnit)
    {
        Unit.Owner.Print(Unit.Cargo.Count + " aboard.");
    }
}
```

### Handle construction, resources, research, and victory in code

Moonwell exposes player slots and colors, teams and changing alliances, selection and selection reactions, resources, food, and victory or defeat. Construction, training, research, building upgrades, and worker deliveries have their own APIs and reactions. That gives a strategy map a way to track delivered resources, run code as an upgrade level is gained, or build rules around a particular barracks finishing a unit.

An upgrade class can react to a research level being gained. Separately, a game component can track deliveries at any building.

```csharp
using Moonwell;
using Moonwell.Objects;

[ObjectId("R020")]
public sealed class SharpBlades : Human.Upgrades.IronForgedSwords
{
    public override void OnResearched(Player player, int level)
    {
        player.Print("Blades upgraded to level " + level);
    }
}

public sealed class Logistics : GameComponent
{
    public override void OnDelivered(Unit worker, Unit building, int gold, int lumber)
    {
        building.Owner.Print("Delivered " + gold + " gold and " + lumber + " lumber.");
    }
}
```

### Work with shops, equipment, and the Reforged bag

Use stock and sale reactions for engine shops, or build a custom shop frame with the UI kit. Reforged's equipment slots and bag are available through the runtime, including item placement and equipment reactions. A bonus held by `item.Carry` lasts while the item is in the ordinary inventory or equipped. Moving the item into the Reforged bag ends that carry. Use `OnEquipped` for a rule that should start only when the hero equips the item. [Moonwell guide to players](https://github.com/wc3-dev/moonwell/blob/main/docs/guide/players.md#players)

Manage stock on an engine shop with Sell Items, or work with equipment on a hero that has the equipment and bag abilities.

```csharp
market.AddStock<Items.PotionOfMana>(count: 2, max: 3);
bool sold = market.Sell<Items.PotionOfMana>(player);

hero.Equip(ring);
var equipped = hero.Equipped;
var bag = hero.Bag;
```

### Work with game time, schedules, and commands

`After` schedules one callback and `Every` schedules a repeating callback. `Run` plays a sequence of steps with waits between them. Timers due in the same millisecond run in creation order. The runtime exposes game time, time-of-day settings, and dawn and dusk reactions for map systems that depend on the clock.

Moonwell also provides chat commands and listeners tied to scopes, synchronized game random helpers, and independently seeded `Dice` for repeatable generation or tests. `RealTime.Now` starts from one player's UTC clock and advances with game time, so pausing the game can leave it behind wall time. `RealTime.LocalNow` reads each machine's own clock inside local code. [Actors, Components & Reactions](/moonwell/components-and-reactions/) · [Abilities, Buffs & Timers](/moonwell/abilities-buffs-and-timers/)

A game component can schedule work, respond to the day-night cycle, and bind a chat command. The random roll comes from the synchronized game generator.

```csharp
using Moonwell;

public sealed class ArenaClock : GameComponent
{
    public override void OnGameStart()
    {
        After(30f, () => Game.Print("The first wave is here."));
        Every(60f, () => Game.Print("Elapsed: " + (int)Game.Time + "s"));
        Command("roll", (player, _) => player.Print(
            "You rolled " + Game.Random.Int(1, 6)));
    }

    public override void OnDawn() => Game.Print("The gates open.");
}
```

## Spells, buffs, weapons, and summons

Ability classes let you start from an engine spell and decide where to add map-specific behavior.

### Add C# behavior to real Warcraft III abilities

An ability can use the game's buttons, targeting, mana costs, cooldowns, and effects while adding C# reactions. Validate or refuse a cast at its start, run custom work when it takes effect, and handle completion or interruption. A cast gives code the caster, target or point, level, and lifetime. Inspect a unit's current abilities and change live cooldown, mana cost, or range separately from the type's declared fields.

For a trap, proc, or passive, a unit or player can also cast an engine ability through a managed dummy. The game supplies the spell's normal effect, while Moonwell can attribute the resulting damage to the source that requested the cast.

Use the normal Storm Bolt ability data and refuse this version’s cast when the target is above half life. `OnCast` fires when the cast takes effect. For a reaction to the missile actually dealing damage, use a damage hook.

```csharp
using Moonwell;
using Moonwell.Objects;

[ObjectId("A020")]
public sealed class FinisherBolt : Human.Abilities.StormBolt
{
    public override void OnCasting(Cast cast)
    {
        if (cast.Target is { } target && target.Life > target.MaxLife / 2f)
        {
            cast.Refuse("Target must be at or below half life.");
        }
    }

    public override void OnCast(Cast cast)
    {
        cast.Caster.Owner.Print("Finisher Bolt cast.");
    }
}
```

A trap can cast the game’s Flame Strike even when it has no unit of its own.

```csharp
Player.NeutralAggressive.CastAt<Human.Abilities.FlameStrike>(x, y, Game.Instance);
```

### Start with ready-to-customize spell templates

`Moonwell.Spells` supplies a homing or point bolt, a ground wave, a dash, a leap and landing impact, an area blast, a pulsing channel, a chain, and a typed summon. Each is an ability class you inherit. Customize its targeting, model, speed, reach, per-level damage, hit rules, and hit reactions as applicable. A dash can apply a debuff as it passes through a target, or a chain can have its own range, delay, appearance, and damage falloff.

With `Moonwell.Spells`, a bolt can be defined by its model, speed, and level values. `Burn` is the buff in the next example.

```csharp
using Moonwell;
using Moonwell.Objects;
using Moonwell.Spells;

[ObjectId("A0F1")]
public sealed class Firebolt : Bolt
{
    public Firebolt()
    {
        Default.Name = "Firebolt";
        Speed = 900f;
        Model = @"Abilities\Weapons\RedDragonBreath\RedDragonMissile.mdl";
        Damage = new PerLevel(75f, 150f, 225f);
    }

    public override void OnHit(Cast cast, Unit target) => target.Apply(new Burn(), cast.Caster);
}
```

### Use scripted buffs and react to engine-applied buffs

Scripted buffs can have a duration, ticks, a source, a status icon, stacking rules, and a lifetime controlled by the unit or another scope. Refresh can reuse the existing instance, per-source stacking keeps separate applications from different sources, and strongest stacking can hand control back to a weaker application when the stronger one ends.

Moonwell can also watch a declared buff when a standard or custom ability lists its ID in its object data. This includes buffs applied through spells, attacks, and supported auras. Your buff class can react to application and removal while the game manages its own duration, icon, and dispel behavior. These systems let the same map use custom timed effects and add code to its ordinary Warcraft III debuffs.

This scripted burn ticks for five seconds and credits its source for the damage.

```csharp
using Moonwell;

public sealed class Burn : Buff
{
    public Burn()
    {
        Duration = 5f;
        Tick = 1f;
        IsHarmful = true;
        Stacking = Stacking.PerSource;
    }

    public override void OnTick() => Source?.Damage(Unit, 10f);
}
```

A different class can run code when the game applies a spell’s own buff.

```csharp
using Moonwell;
using Moonwell.Objects;

[ObjectId("A021")]
public sealed class FrostBolt : Human.Abilities.StormBolt
{
    public FrostBolt() => Default.Buffs.Set<Frozen>();
}

[ObjectId("B021", Carrier = "A022")]
public sealed class Frozen : Other.Buffs.StunnedBPSE
{
    public override void OnApply() => Unit.Owner.Print("Frozen!");
}
```

### Model weapons, summoned units, and pets

Work with both weapons on a live unit, including damage dice, range, and cooldown. Units can summon typed units with optional timed life, and the runtime can track the summoner and its summons. A separate pet relationship lets a map pair a unit with a master and expose that relationship to reactions or a pet frame. [Abilities, Buffs & Timers](/moonwell/abilities-buffs-and-timers/) · [Spell templates guide](https://github.com/wc3-dev/moonwell/blob/main/docs/guide/simulation.md#spell-templates)

Tune the live first weapon, then summon a wolf class defined by your map and designate that unit as the hero’s pet.

```csharp
var sword = hero.Weapon(0);
sword.BaseDamage = 30;
sword.DiceCount = 2;
sword.Cooldown = 1.2f;
sword.Range = 150;

var wolf = hero.Summon<SpiritWolf>(hero.X, hero.Y, 60f, this, limit: 1);
hero.Pet = wolf;
```

## Combat, stats, and progression

The combat and stat layers turn separate spell, item, and talent effects into rules that can interact through one damage pipeline.

### React to individual stages of damage and healing

The core runtime exposes game damage and hooks for the unit dealing or receiving it. `Moonwell.Damage` adds hooks before armor, after armor, when a hit would be lethal, after the damage lands, and once for a burst of damage from a source. You can apply an offensive modifier before armor, implement a shield after armor, or trigger a reaction based on what actually landed. Code can deal tagged damage and carry context such as its source, attack or spell classification, and damage kind through the pipeline. [Damage & Healing](/moonwell/damage/)

The healing pipeline exposes the amount before it is applied and the effective healing and overheal afterward. Source, target, and observer reactions can support mechanics such as bonus healing, a heal-triggered effect, or a combat log with distinct damage and healing events.

With `Moonwell.Damage`, this ward halves damage in the target’s after-armor stage.

```csharp
using Moonwell;

public sealed class ArmorWard : Buff, IDamageTarget
{
    public void OnTaken(Hit hit)
    {
        hit.Amount *= 0.5f;
    }
}
```

A heal can report how much life actually went in and how much was overheal.

```csharp
var result = healer.Heal(target, 120f, tag: "Mending");
if (result != null)
{
    Game.Print("Healed " + result.Done + ", overheal " + result.Over);
}
```

### Build a stat system with clear stacking rules

Units and players can have map-defined stats, per-type and per-instance bases, formulas derived from other stats, limits, and change reactions. Flat bonuses, additive percentages, multipliers, and late flat adjustments are applied in a defined order. Named modifier groups can refresh, stack separately, stack by source, or select the strongest member. Modifiers can be tied to a buff, item carry, talent, or any other scope that controls when the bonus expires.

The same system can drive game stats such as maximum life and mana, movement speed, regeneration, armor, primary attributes, and attack speed and range. Permanent changes can be applied as one-time steps. `StatSet` lets a map choose which values to include in a save, and `Score` gives the map its own per-player counters for things such as kills or objectives.

Declare a capped whole-number rage stat. Use the stat in an item’s `OnPickedUp` reaction to give the carrier armor and rage bonuses for the lifetime of the carry.

```csharp
public static class ArenaStats
{
    public static readonly Stat Rage = new("Rage", 0f, least: 0f, most: 100f, whole: true);
}
```

```csharp
// Inside an item’s OnPickedUp(Unit carrierUnit) override.
carrierUnit.Modify(Stat.Armor, 5f, heldBy: Carry, group: "Protection ring");
carrierUnit.Modify(ArenaStats.Rage, 10f, heldBy: Carry);
float totalRage = carrierUnit.Get(ArenaStats.Rage);
```

### Turn on ready-made combat and reward mechanics

`Moonwell.Stats` connects ready-made stats to damage, healing, ability fields, and rewards. It includes critical hits and heals, hit chance, evasion, directional parry, block, attack and spell power, armor and spell penetration, resistance, area damage reduction, barriers, stagger, life steal, mana leech, and healing bonuses.

It also provides effects for cooldown, mana cost, cast range and speed, experience gain, and gold bonuses. Core handles crowd-control reduction for supported buffs. Experience, loot, and gearing systems can build on the available stat types, including map-defined behavior for values such as drop rate and item level. [Damage and healing guide](https://github.com/wc3-dev/moonwell/blob/main/docs/guide/spells.md#damage) · [Stats and scores guide](https://github.com/wc3-dev/moonwell/blob/main/docs/guide/stats.md#stats-and-scores)

With `Moonwell.Stats`, give an item’s carrier evasion and use the owning component for a temporary barrier.

```csharp
hero.Modify(Stat.Evasion, 20f, heldBy: item.Carry);
hero.Modify(Stat.LifeSteal, 10f, heldBy: item.Carry);
hero.AddBarrier(200f, heldBy: this, seconds: 8f);
```

## Spatial queries, terrain, and procedural worlds

Spatial queries let the map ask what is nearby or reachable. Terrain and generation packages use those answers to drive how the world changes.

### Ask gameplay questions about positions and ranges

`Moonwell.Maths` provides vectors, angles, easing, bounds, polygons, and raycasts. `Moonwell.Interactions` supplies queries for nearby units, items, and destructables, with filters for ranges, rects, polygons, and lines. Use these primitives for targeting, build placement, or checking what a sweep hits.

Interactions can react when a pair of objects comes within range, stays there, or separates. Auras, hazards, or proximity triggers can use that lifecycle and hold charges or temporary effects on the pair. Gizmos let an interaction have a location and lifetime even when it needs no visible game unit. `Moonwell.Areas` adds regions that detect unit entry, stay, and exit for capture zones, checkpoints, and map objectives. [Interactions & Finding](/moonwell/interactions/) · [Areas](/moonwell/areas/) · [Maths](/moonwell/maths/)

An aura can use the interaction’s proximity lifecycle. This one ticks against enemy units every half-second.

```csharp
using Moonwell;

public sealed class FireAura : Interaction<Unit, Unit>
{
    public FireAura()
    {
        Range = 300f;
        Tick = 0.5f;
    }

    public override bool Accepts(Unit other) => Holder.Owner.IsEnemy(other.Owner);
    public override void OnTick(Pair pair) => Holder.Damage(pair.Other, 10f);
}
```

A World Editor region named `Shop` can be used as an area that reacts to heroes entering it.

```csharp
public sealed class ShopFloor : Area
{
    public ShopFloor() => Shape = AreaShape.Region("Shop");

    public override bool Accepts(Unit unit) => unit is Hero;

    public override void OnUnitEntered(Unit enteringUnit)
    {
        enteringUnit.Owner.Print("Welcome to the shop.");
    }
}
```

### Read and modify the ground during play

`Moonwell.Terrain` exposes ground height, slope, cliff and water information, passability, and ground raycasts. It also supports scoped terrain changes such as raised ground, tile changes, blight, or blocked cells. A map can apply a temporary terrain effect and release it through its lifetime scope.

`Moonwell.Pathing` looks for a spot that fits a unit, finds nearby free spots for a group, checks build placement or reachability, and searches for a route that accounts for movement type and size. `NearestSpot` accounts for units already standing there. `FindPath` searches around terrain, buildings, and destructables and leaves moving units to the game’s movement system.

With `Moonwell.Terrain` and `Moonwell.Pathing`, block walking and building while a cast lasts, then use a unit’s pathing queries to check a position and route.

```csharp
Terrain.Block(x, y, 128f, Pathing.Walk | Pathing.Build, cast);

float groundHeight = Terrain.Height(x, y);
var landing = unit.NearestSpot(x, y);
var route = unit.FindPath(x, y);

if (route.Reaches)
{
    Game.Print("Route length: " + route.Length);
}
```

### Generate terrain from a seed

`Moonwell.Procgen` provides seeded noise and fields, terrain generation with hills, tile painting and blocked ground, and tools for placing trees or scattering objects. It can level a spawn, cut passages, and connect areas with roads. The generator shapes slopes on the source terrain. Cliffs, ramps, and water come from the underlying map. With a shared seed and inputs, you can reproduce a layout for testing or generate a new one for each game. [Terrain guide](https://github.com/wc3-dev/moonwell/blob/main/docs/guide/terrain.md#terrain) · [Procedural terrain guide](https://github.com/wc3-dev/moonwell/blob/main/docs/guide/terrain.md#procedural-terrain)

Start with a fixed seed, paint grass and rock by slope, block steep ground, and leave the spawn area level.

```csharp
using Moonwell.Procgen;

var hills = new TerrainGenerator(2718) { Highest = 400f, FeatureSize = 2048f };
hills.Paint(Tile.LordaeronSummerGrass);
hills.Paint(Tile.LordaeronSummerDirt, fromHeight: 0.5f, cover: 0.6f);
hills.Paint(Tile.LordaeronSummerRock, fromSlope: 25f);
hills.Block(Pathing.Walk | Pathing.Build, fromSlope: 35f);
hills.Level(spawn.X, spawn.Y, 512f);
hills.Plan(Terrain.Playable).Apply(Game.Instance);
```

## Physics, effects, and presentation

Movement, collision, and presentation can follow the same lifetime as the ability or gameplay event that created them.

### Give projectiles and movement a physical model

`Moonwell.Physics` provides missiles, ballistics, knockback, walls, and collision reactions. A projectile can account for height and gravity and report impacts. Movement effects can use acceleration, friction, bouncing, and sliding, and react when a push ends or the object reaches rest. Use the same machinery for a spell projectile, a leap, or a knockback that respects the surrounding terrain.

With `Moonwell.Physics`, define a projectile that hits enemies. A caster can fire it at a target while the chosen scope is active.

```csharp
using Moonwell;

public sealed class EmberMissile : Missile
{
    public EmberMissile()
    {
        Model = @"Abilities\Weapons\RedDragonBreath\RedDragonMissile.mdl";
        Speed = 900f;
        Radius = 24f;
        ImpactDamage = 75f;
        DamageKind = DamageKind.Fire;
    }

    public override bool CanHit(Actor other) => other is Unit unit && Source!.Owner.IsEnemy(unit.Owner);
}
```

```csharp
caster.Fire(new EmberMissile(), target, this);
target.Knockback(caster.AngleToPoint(target), 300f, 0.5f);
```

### Give presentation effects the same lifetimes as gameplay

Create or attach special effects, control their scale, facing, color and animation, and keep them on the scope that created them. Moonwell also provides floating text, animated text effects, color and text helpers, 2D and positional sounds, music, weather, lightning, visibility effects, and minimap icons and pings. A warning marker, a beam, or a buff's sound can disappear with its scope instead of requiring a separate cleanup system. [Effects guide](https://github.com/wc3-dev/moonwell/blob/main/docs/guide/spells.md#special-effects)

A buff can own the model above its unit. A channel can own the lightning beam that follows its participants.

```csharp
public sealed class Blessed : Buff
{
    protected override void OnAdded()
    {
        Unit.AddEffect(
            @"Abilities\Spells\Human\InnerFire\InnerFireTarget.mdl",
            AttachPoint.Overhead, this);
    }
}
```

```csharp
var beam = Lightning.Between(LightningKind.DrainLife, caster, target, cast);
var sight = player.Reveal(x, y, 600f, cast);
target.PopText("Drained", Color.Red);
```

## AI you can compose, inspect, and simulate

AI decisions can use the same unit state, spatial queries, and orders as the rest of the runtime.

### Give units, players, or the whole game a brain

`Moonwell.AI` supplies scoped brains and blackboards. A brain can think at intervals or wake when something changes. Facts can be remembered on a unit, its player, or the game and read up that chain. Choose how much control the brain takes, from supplying a few orders to full control of a unit's behavior. Code can also give build and train orders.

This unit brain reads an alarm from its blackboard. A player can set the alarm once for the guards on that player’s side.

```csharp
using Moonwell;
using Moonwell.AI;

public sealed class Guard : UnitBrain
{
    public static readonly Fact<Unit?> Alarm = new Fact<Unit?>("alarm");
    static readonly Fact<bool> Hurt = new Fact<bool>("hurt", keep: 0.5f,
        read: board => board.Unit!.Life < board.Unit!.MaxLife / 2f);

    public float HomeX, HomeY;

    protected override void OnAdded() => ThinkEvery = 0.25f;

    public override void OnDamaged(Damage damage) => Wake();

    protected override void Think()
    {
        var raider = Read(Alarm);
        if (Read(Hurt))
        {
            OrderAt(Orders.Move, HomeX, HomeY);
        }
        else if (raider != null)
        {
            OrderOn(Orders.Attack, raider);
        }
    }
}
```

```csharp
using Moonwell.AI;

unit.Add(new Guard { HomeX = unit.X, HomeY = unit.Y });
player.Blackboard().Set(Guard.Alarm, raider);
```

### Choose between scored decisions and behavior trees

Use a utility system that scores options with curves against facts such as health, threat, or distance. Score a list of candidates when the decision is also about *which* target, job, or destination to choose. Behavior trees let you define sequences, selectors, parallel work, conditions, and actions that continue over multiple ticks. A map can use these tools for a single boss or share a decision model across many agents.

Import `Moonwell.AI`, create the choice once per unit brain, and call `choice.Run(Blackboard)` from `Think`. Retreat scores more highly as the unit loses life, and holding position has a constant score.

```csharp
var life = new Fact<float>("life fraction", keep: 0f, read: board =>
    board.Unit!.Life / board.Unit!.MaxLife);

var choice = new Choice
{
    new Option("retreat", () => OrderAt(Orders.Move, homeX, homeY))
    {
        { life, Curve.Falling },
    },
    new Option("hold", () => Order(Orders.Stop), weight: 0.2f),
};

choice.Run(Blackboard);
```

With `using Moonwell.AI;` and `using static Moonwell.AI.Nodes;`, a brain can build a tree that interrupts a patrol when the `hurt` fact is true.

```csharp
var tree = new Tree(this,
    Select(
        When(hurt, MoveTo(() => homeX, () => homeY)),
        Repeat(Sequence(
            FollowRoute(() => outbound),
            FollowRoute(() => returning)))));

// In the brain's Think override.
tree.Run();
```

### Start with combat brains and coordinated squads

`Moonwell.AI.Combat` adds a lane walker and reusable combat pieces for following routes, selecting targets, setting cast conditions, reacting to threats, and retreating. Squads assign units places around a formation and support standing or marching together. Development builds can show a selected brain's current decisions, scores, blackboard facts, and running behavior tree while the map plays. [AI guide](https://github.com/wc3-dev/moonwell/blob/main/docs/guide/ai.md#ai-brains-and-blackboards) · [Combat AI guide](https://github.com/wc3-dev/moonwell/blob/main/docs/guide/ai.md#ai-combat)

Add `Moonwell.Pathing` alongside `Moonwell.AI.Combat` to generate the route with `FindPath`. The lane walker follows it with its own targeting preferences and retreat threshold.

```csharp
using Moonwell.AI.Combat;

unit.Add(new LaneWalker(unit.FindPath(goalX, goalY))
{
    MeetRange = 600f,
    Targets = { Target.Nearest, Target.Weakest.Weight(2f) },
    PullBack = { Below = 0.25f },
});
```

Assign units to a squad and issue the formation’s pending movement orders from a timer.

```csharp
using Moonwell.AI.Combat;

var squad = new Squad(footman, knight, priest);
squad.March(knight.FindPath(goalX, goalY));
Every(0.25f, () => squad.Order());
```

## Custom UI, player input, and storytelling

A map can turn its gameplay state into game UI or use a player input event to drive a synchronized decision.

### Create UI as C# objects

`Moonwell.Frames` provides panels, labels, images, model views, buttons, text fields, chat boxes, checkboxes, sliders, and progress bars. Compose them in a frame tree, anchor and size pieces, and listen for clicks, edits, and other frame events. Attach a screen to a scope and it closes with that scope. Per-player presentation lets the same map show one player a shop or quest panel without showing it to the whole lobby.

The UI layer also supports fades and other tweens, game-interface pieces, custom frame definitions, and rebuilding map frames when a saved game is loaded. A map can use these tools for a small overlay, a screen tied to a particular unit, or a more extensive custom HUD.

Use `Moonwell.Frames` to show a compact objective panel to Player One. The game component’s scope owns the panel and its children.

```csharp
using Moonwell;

public sealed class ObjectiveHud : GameComponent
{
    public override void OnGameStart()
    {
        var panel = Screen.Add(new Panel
        {
            Width = 0.24f,
            Height = 0.10f,
            Anchor = FramePoint.TopRight,
        }, this, shownTo: Player.One);

        panel.Add(new Label
        {
            Text = "Hold the gate",
            Anchor = FramePoint.Top,
            Offset = new Vector2(0f, -0.015f),
        });
    }
}
```

### Start with reusable widgets, full windows, and HUD parts

`Moonwell.Kit` adds themed windows, tabs, rows and columns, grids, scrolling lists, icon slots with drag and swap behavior, rich tooltips, and tree views. It includes shop, settings, and talent windows. A map can offer a themed inventory, a rank-based talent screen, or a shop that uses its own game rules while reusing the underlying controls.

HUD parts include unit and pet frames, unit lists and selection views, portraits, action buttons, status bars, cast bars, buff rows, stat lists, a scoreboard, and a minimap cluster. Bind a unit frame to a hero or a selection view to a player. The pieces are frames themselves, so a map can lay them out differently, give them another texture, or apply a theme across a whole set of widgets.

The kit can put tabbed equipment slots and an item tooltip in a player’s window.

```csharp
var bag = Screen.Add(new Window { Title = "Bag", Width = 0.3f, Height = 0.25f }, this, shownTo: owner);
var tabs = bag.Add(new Tabs());
var slots = tabs.Page("Gear").Add(new SlotGrid { Columns = 4, Rows = 3 });
slots[0].Icon = @"ReplaceableTextures\CommandButtons\BTNSteelMelee.blp";
slots[0].Tooltip = new RichTooltip { Icon = slots[0].Icon, Title = "Sword", Text = "+10 damage", Cost = "150 gold" };
```

In the same player’s HUD, bind a unit frame and cast bar to their hero.

```csharp
var frame = Screen.Add(new UnitFrame { Anchor = FramePoint.Left },
    this, shownTo: owner);
frame.Show(hero);

var castBar = Screen.Add(new CastBar(), this, shownTo: owner);
castBar.Follow(hero);
```

### Use the mouse, keyboard, and camera through map APIs

`Moonwell.Input` exposes per-player mouse and keyboard state and events, and camera operations such as pan, follow, distance, and applying a placed camera. The build and runtime can avoid mouse-move tracking when the map only wants button events. That matters for multiplayer input, where a map should subscribe to the data its gameplay actually uses.

Attach this component to the players who should receive the controls. Both input reactions can change synchronized gameplay.

```csharp
using Moonwell;

public sealed class Controls : PlayerComponent, IMouseWatch, IKeyWatch
{
    public void OnMousePressed(Mouse mouse, MouseButton button)
    {
        Player.Print("Mouse input received.");
    }

    public void OnKeyPressed(Keyboard keyboard, Key key)
    {
        if (key == Key.Q && keyboard.Shift)
        {
            Player.Print("Shift + Q");
        }
    }
}
```

A player camera can apply the `Intro` camera saved in World Editor.

```csharp
player.Camera().Apply(CameraSetup.Named("Intro"), 2f);
```

### Build quests, dialogs, scores, and scenes

Moonwell supports the game's quest log, objectives, native dialogs, multiboards, and leaderboards. Tie one to a scope and it ends with the activity it belongs to. Show progress for a side quest, track a team's score, or offer choices when the map enters a new phase.

Cinematics are written as C# sequences that yield between actions. A sequence can wait through camera work, a line of dialogue, a fade, or a timed beat, then continue with the next step. It can control presentation for its watchers and use the same scope tools for effects and UI it introduces. [Frames guide](https://github.com/wc3-dev/moonwell/blob/main/docs/guide/frames.md#frames) · [UI kit guide](https://github.com/wc3-dev/moonwell/blob/main/docs/guide/ui.md#the-ui-kit) · [Cinematics guide](https://github.com/wc3-dev/moonwell/blob/main/docs/guide/ui.md#cinematics)

Add a quest objective and a timed opening scene to a game component. The component owns both lifetimes.

```csharp
using System.Collections.Generic;
using Moonwell;

public sealed class Prologue : GameComponent
{
    public override void OnGameStart()
    {
        var quest = Quest.Create("Hold the gate", "Survive the first wave.", this);
        quest.AddRequirement("Keep the gate standing.");
        Cinematic.Play(Scene, this);
    }

    private IEnumerable<Wait> Scene(Cinematic cine)
    {
        yield return cine.FadeIn(1f);
        yield return Wait.Seconds(2f);
        yield return cine.FadeOut(1f);
    }
}
```

A native dialog can let each player choose a mode. The ordered map stores the choices the game rules can tally.

```csharp
var votes = new OrderedMap<Player, string>();
var mode = Dialog.Create("Pick a mode", this);
mode.AddButton("Easy", who => votes[who] = "Easy");
mode.AddButton("Hard", who => votes[who] = "Hard");
mode.ShowTo(Player.Users);
```

## Data-driven design, player files, and saves

Generated data gives you a place to tune a map outside its gameplay classes, and player files and saves carry player-specific state between games.

### Edit game content in CSV or JSON with typed C# access

The `data/` folder turns CSV and JSON files into generated `Data` members. Use it for spell values by level, item catalogs, quests, stats, and tuning tables. Code can access a named row or field, and a bad reference becomes a compiler error. The data importer supports typed columns and list values, so a spreadsheet's numbers can drive C# declarations and runtime behavior through the same generated data.

`Moonwell.Json` provides a JSON tree API that can run in a map, with familiar node, object, array, parsing, and serialization operations. This is useful when your map needs to handle structured data during gameplay as well as at build time.

Save these tuning values as `data/abilities.csv`. On the next build, the Smite constructor can read the typed damage column.

```csv
Id,Damage:float
Smite,75;150;225
```

```csharp
Default.Damage = Levels(Data.Abilities.Smite.Damage);
```

At runtime, use `Moonwell.Json` to turn a settings object into a player file.

```csharp
using Moonwell.Json;

var settings = new JsonObject
{
    ["volume"] = 80,
    ["shown"] = new JsonArray { "gold", "kills" },
};
PlayerFile.Write(player, "settings.txt", settings.ToJsonString());
```

### Run analysis and generation while the map builds

A project's `buildtime/` folder can contain C# `BuildStep` classes that run on .NET before the game code compiles. `Moonwell.BuildTime` lets a step inspect map metadata, terrain, pathing cells, placed objects, regions, cameras, sounds, or imports. It can validate a map design, generate data for the game, or stop the build with an actionable error. Return generated values by name for the map to read through `Data`. The build step itself stays in the build environment.

This gives map makers a way to automate checks such as a creep route reaching its goal, or to derive gameplay data from objects already placed in the editor. Build steps can also be exercised from .NET tests.

Save this build step under `buildtime/`. It fails the build if there is no four-direction path through walkable cells between the centers of `Spawn` and `Goal`. This checks the editor's pathing grid. A particular unit’s size and obstacles created during play can still affect its route. On success, the step exposes the goal’s position to the map.

```csharp
using System.Linq;
using Moonwell.BuildTime;

public sealed class CheckRoute : BuildStep
{
    public override void Run()
    {
        var spawn = Map.Region("Spawn");
        var goal = Map.Region("Goal");
        var reachable = Map.Cells
            .Where(cell => cell.CanWalk)
            .FloodFrom(spawn.CenterX, spawn.CenterY);

        if (!reachable.Contains(goal.CenterX, goal.CenterY))
        {
            Fail("The route from Spawn to Goal is blocked.");
        }

        Give("Goal", new { X = goal.CenterX, Y = goal.CenterY });
    }
}
```

Once the build generates the data class, the game can read the position.

```csharp
float goalX = Data.Goal.X;
float goalY = Data.Goal.Y;
```

### Keep progress and preferences across games

Player files live on the player's computer in the map's save folder. A scoped read can share the result with the whole match, and replays skip writes. Plain text suits preferences a player can edit. With `encrypted: true`, the file is sealed for the map's `SaveKey`, the player's starting name, and the filename.

Derive from `SaveGame` with numbered `[Saved]` members to keep character and campaign progress. Stable field numbers let old saves survive field renames and reordering, and new fields can keep their defaults when loading an older save. Save slots support multiple characters or runs. Progress can also be represented as a code the player types back in. Compact byte writers and readers support custom codes and data formats. [Data files guide](https://github.com/wc3-dev/moonwell/blob/main/docs/guide/multiplayer.md#data-files) · [Build-time code guide](https://github.com/wc3-dev/moonwell/blob/main/docs/guide/build-time.md#code-that-runs-while-the-map-builds) · [Saves guide](https://github.com/wc3-dev/moonwell/blob/main/docs/guide/multiplayer.md#saves)

With a `SaveKey` configured on the `Map` class, record a hero’s progress in its own save slot. Keep the saved field numbers stable across versions.

```csharp
using Moonwell;

public sealed class HeroProgress : SaveGame
{
    [Saved(1)] public int HeroType;
    [Saved(2)] public int Level;
}

public sealed class ProgressSaves : PlayerComponent
{
    public void SaveHero(Hero hero)
    {
        var progress = new HeroProgress
        {
            HeroType = hero.TypeId,
            Level = hero.Level,
        };
        SaveGame.Save(Player, progress, "hero");
        Player.Print("Your save code: " + progress.Code);
    }

    public void ShowSavedLevel()
    {
        Load<HeroProgress>(Player, "hero", progress =>
        {
            if (progress != null)
            {
                Player.Print("Saved level: " + progress.Level);
            }
        });
    }
}
```

For a separate player preference file, write it to the player’s save folder and read it through a scope.

```csharp
PlayerFile.Write(player, "settings.txt", "volume=80");
Game.Instance.ReadFile(player, "settings.txt", text =>
{
    Game.Print(text ?? "Using default settings.");
});
```

## Models, textures, and assets as build inputs

Asset preparation runs alongside the map build, so models and textures can be checked against the data and code that reference them.

### Let the build prepare assets for the game

Keep custom files in `assets/` at their intended game paths. Moonwell copies files into the map, converts supported PNG inputs to BLP, generates disabled versions of command icons, and maintains the import list. You can use the same asset setup for the built map and for objects you preview in World Editor.

Texture recipes can generate pieces of a texture, recolors, round icons, and the textures for different steps of a progress bar. Model recipes can prepare copies for display in a model view. These generated variants give a unit frame or HUD a consistent set of assets with the recipe stored alongside the source images and models.

Place an image and a texture recipe together. The recipe produces a green version of the texture and the steps for a progress bar.

```text
assets\
└── war3mapImported\
    ├── UI-StatusBar.png
    └── UI-StatusBar.looks.csv
```

```csv
Name,Color,Bar
Life,00ff00,yes
```

After building, use the generated asset in a frame.

```csharp
panel.Add(new ProgressBar
{
    Texture = Looks.UIStatusBar.Life,
    Value = 0.5f,
});
```

### Diagnose missing game and custom files

The CLI can look up or extract installed game files for Classic, HD, or Reforged graphics. `moonwell mdx` traces a model's texture and effect dependencies and shows which files resolve to the game, to custom assets, or are missing. The build can warn about broken asset references in declarations, map data, and model dependencies, and can report assets it did not see referenced.

`Moonwell.GameData` reads Warcraft III installation data and object tables. `Moonwell.MapFiles` reads and writes the map's object files. These libraries serve the framework's build pipeline and can also support tools working with the same game data. [Assets guide](https://github.com/wc3-dev/moonwell/blob/main/docs/guide/build.md#assets) · [CLI & Build](/moonwell/reference/cli-and-build/)

Look up a game texture, inspect the dependencies of a model, and extract the texture into the project’s assets folder.

```powershell
moonwell game find "Textures\HeroFarseer.blp" --graphics classic
moonwell mdx "Units\Human\Footman\Footman.mdx" --graphics classic
moonwell game extract "Textures\HeroFarseer.blp" --out ".\assets\Textures\HeroFarseer.blp" --graphics classic
```

<div id="test-and-debug-a-map-at-the-speed-you-need"></div>

## Debug a running map

### Inspect a running game from inside the map

Development builds include an in-game debug mode. Turn it on with `-debug`, then Ctrl+click an object to inspect its state and see spatial information such as ranges, cells, and area outlines. Halt Moonwell's simulation clock, step it in controlled increments, or change its speed. Use the displays for active timers, scope trees, held objects, profiling, and possible leaks to investigate work that is running too often or staying alive too long.

Chat commands let you locate or spawn a unit, adjust resources or hero level, set time of day, test damage and healing, reveal the map, or reset cooldowns for testing. A project can add its own debug commands and object displays, such as a command that starts the next wave or a panel showing a boss's phase.

Enter these commands one at a time in the chat of a development build. Turn on debug mode, halt it with Ctrl+H, and then step it.

```text
-debug
-step 10
-scopes
-timers
-profile
-spawn Footman 5
```

A custom type can show its own state in the debug panel.

```csharp
using Moonwell;

public sealed class HealingWell : Gizmo, IDebugShown
{
    public int TotalHealing;

    public void ShowDebug(DebugLines lines)
    {
        lines.Add("Total healing: " + TotalHealing);
    }
}
```

### Trace runtime failures back to C#

Moonwell adds C# source locations to runtime errors. Development builds show the exception message as well as the hook and location, and the full runtime log is available for both development and release builds. Repeated errors are throttled so an issue inside a timer does not fill the screen. A development loop guard can stop a runaway loop in map code and identify its line. Combined with build diagnostics and map simulation, this gives a map maker ways to reproduce, diagnose, and fix issues at several stages of development. [Debug mode guide](https://github.com/wc3-dev/moonwell/blob/main/docs/guide/build.md#debug-mode) · [Diagnostics & Errors](/moonwell/reference/diagnostics/)

Log a milestone and add a useful failure message to a timer. If the check fails, the runtime log points back to the C# callback.

```csharp
using System;
using Moonwell;

public sealed class StartupCheck : GameComponent
{
    public override void OnGameStart()
    {
        Game.Log("Starting the gate siege.");

        After(1f, () =>
        {
            if (Player.One.SlotState != SlotState.Playing)
            {
                throw new InvalidOperationException("The first player slot is empty.");
            }
        });
    }
}
```

```text
Documents\Warcraft III\CustomMapData\Moonwell\log.txt
```

## Source and further reading

Moonwell is distributed under the MIT license. Its source, starter map, package code, and test suites are available in the project repository. For examples and details beyond this overview, start with the project guide. [Moonwell repository](https://github.com/wc3-dev/moonwell) · [MIT license](https://github.com/wc3-dev/moonwell/blob/main/LICENSE) · [Moonwell project guide](https://github.com/wc3-dev/moonwell/blob/main/docs/guide.md)
