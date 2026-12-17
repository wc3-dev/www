---
title: Runtime API
description: Reference for the core Moonwell map, actors, components, scopes, abilities, buffs, and timers.
---

This reference covers the core APIs used by the guides. The Moonwell packages provide XML documentation for editor hover and navigation. [Moonwell source](https://github.com/wc3-dev/moonwell/tree/main/src/Moonwell)

## Map configuration

`Map` configures the map during the build and creates the starting components at runtime. Inherit from it once in the map project.

| Member | Description |
| --- | --- |
| `Name`, `Author`, `Description`, `RecommendedPlayers` | Protected setters for the source map's metadata. Empty strings keep its saved values. |
| `DataSet` | Protected setter for `Default`, `Custom`, or `Melee`. Defaults to `Default`. |
| `DataVersion` | Protected setter for `ReignOfChaos`, `FrozenThrone`, or `ForsakenKingdom`. Defaults to `ForsakenKingdom`. |
| `Components` | Protected `List<GameComponent>` for starting game components. |
| `PlayerComponents` | Protected `List<Func<PlayerComponent>>` for per-player starting components. |
| `Slots` | Protected `List<Slot>` for fixed player and team configurations. |
| `SaveFolder`, `SaveKey` | Settings for player files and saves. |

[Project & World Editor](/moonwell/project-and-editor/) covers the source folder and additional map settings.

## Lifetime scopes

| Type or member | Description |
| --- | --- |
| `Scoped.Parent` | The containing `Scope?`, retained after the child ends. |
| `Scoped.HasEnded` | True after the end has finished. |
| `Scoped.End()` | Ends the object once. It calls `OnEnd()` before ending the object's own scope children. |
| `Scope.ChildCount` | Number of active direct children. |
| `Scope.After(float seconds, Action action)` | Schedules a single callback. |
| `Scope.Every(float seconds, Action action)` | Schedules a repeated callback. |
| `Scope.Share(...)`, `Scope.ReadFile(...)` | Scope-bound operations for sharing local values and reading player files. |

Game and player scopes last for the game. Use a game component to create a scope you can end, such as a round. A unit's `Owner` refers to its player, while `Parent` refers to its lifetime scope.

## Actors and widgets

`Actor` provides `ComponentCount`, `Get<T>()`, `GetAll<T>()`, `Has<T>()`, `Remove(Component)`, `Remove<T>()`, and `RemoveAll<T>()`. Concrete actor types provide `Add<T>(T component, Scope? heldBy = null)` for their own component base class.

### Game

| Member | Description |
| --- | --- |
| `Game.Instance` | The game actor and game-long scope. |
| `Game.Time`, `Game.TimeOfDay` | Time on the game clock in seconds and the current game-day hour. |
| `Game.Random` | The synchronized game random source. |
| `Game.Print(text)`, `Game.Log(text)` | Display a message or write to the runtime log. |

### Player

| Member | Description |
| --- | --- |
| `Player.Get(int slot)`, `Player.One` | Get a player by zero-based slot or use the named first slot. |
| `Player.Of(player? handle)` | Get the Moonwell player for a native handle. |
| `player.Print(text)` | Display a message to this player. |
| `player.LevelOf<T>()`, `player.SetLevel<T>(level)`, `player.AddLevel<T>()` | Read and change a research level for an upgrade class. |

### Unit and Hero

| Member | Description |
| --- | --- |
| `Unit.Create<T>(Player owner, float x, float y, Scope scope, float facing = 270f)` | Create a unit or hero of type `T`. A raw type-ID overload is also available. |
| `Unit.Of(unit? handle)` | Return the unit wrapper, initializing it on first use as needed. |
| `unit.Owner`, `unit.TypeId` | Current owning player and current unit type ID. |
| `unit.Life`, `unit.MaxLife`, `unit.Default` | Current life, maximum life, and declared object data. |
| `unit.AbilityOf<T>()`, `unit.LiveAbilities` | Get a typed ability wrapper or list current abilities. |
| `unit.Apply<T>(T buff, Unit? source = null, Scope? heldBy = null)` | Apply a scripted buff and return the active instance. |
| `unit.Remove()`, `unit.IsGone` | Remove the unit and determine if the game object is gone. |
| `hero.SetLevel(int level, bool showEffect = true)` | Change a live hero's level. |

### Item and Destructable

Use `Item.Create<T>(x, y, scope)` to place an item on the ground, or `Item.Create<T>(unit, scope)` to give it to a unit. `item.Carry` is the scope that holds effects while the item is carried. Use `Destructable.Create<T>(x, y, scope, facing, scale, variation)` for a destructable.

`Item.Of(item? handle)` and `Destructable.Of(destructable? handle)` wrap existing handles. Read `IsGone` to check whether the underlying widget has been removed.

## Components and reactions

`Component.Actor` is available from `OnAdded` onwards. Override `OnAdded` and `OnRemoved` for setup and cleanup. Game and player components derive from `MapComponent`, which provides map-level hooks. `Buff` derives from `UnitComponent`.

See [Actors, Components & Reactions](/moonwell/components-and-reactions/#reactions) for common reaction signatures and dispatch order. [MapComponent source](https://github.com/wc3-dev/moonwell/blob/main/src/Moonwell/Actors/MapComponent.cs)

## Abilities, buffs, and timers

| Type | Common members |
| --- | --- |
| `Ability` | `OnCasting`, `OnCast`, `OnFinished`, `OnLearned`, `OnLost`, `CooldownLeft`, `LiveCooldown`, `LiveManaCost`, `LiveRange`. |
| `Cast` | `Ability`, `Caster`, `Target`, `X`, `Y`, `Level`, `TookEffect`, `RanToEnd`, `Ended`, `Refuse(string text)`. |
| `Buff` | `Duration`, `Tick`, `Stacking`, `EndsOnDeath`, `Source`, `Remaining`, `OnApply`, `OnTick`, `OnExpire`. |
| `Timer` | `Interval`, `IsPeriodic`, `Remaining`, `End()`. |
| `Damage` | `Target`, `Source`, `Amount`, `Tag`, `IsAttack`, `IsArea`, `Power`. |

See [Abilities, Buffs & Timers](/moonwell/abilities-buffs-and-timers/) for the hook lifecycles and stacking options. For code inside `Local.For`, consult the [multiplayer rules](/moonwell/multiplayer/) and the API's `LocalSafe` or `MachineLocal` contract.

## Multiplayer, collections, and utilities

- `Local.For(Player player, Action action)` runs the action on the chosen player's machine.
- `OrderedSet<T>` and `OrderedMap<TKey, TValue>` preserve insertion order. Use snapshot or index-based iteration when mutating during traversal. See [Deterministic iteration](/moonwell/multiplayer/#deterministic-iteration).
- `ObjectTypes` resolves declared and standard object IDs. See [Objects & Natives API](/moonwell/reference/objects-and-natives/#object-types-and-ids).
