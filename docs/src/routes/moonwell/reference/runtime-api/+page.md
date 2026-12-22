---
title: Runtime API
description: Reference for the core Moonwell map, actors, components, scopes, abilities, buffs, and timers.
---

This reference covers the core `Moonwell` APIs used by the guides. The other core packages have their own pages: [Damage & Healing](/moonwell/damage/), [Interactions & Finding](/moonwell/interactions/), [Areas](/moonwell/areas/), and [Maths](/moonwell/maths/). The Moonwell packages provide XML documentation for editor hover and navigation. [Moonwell source](https://github.com/wc3-dev/moonwell/tree/main/src/Moonwell)

## Map configuration

`Map` configures the map during the build and creates the starting components at runtime. Inherit from it once in the map project.

| Member | Description |
| --- | --- |
| `Name`, `Author`, `Description`, `RecommendedPlayers` | Protected setters for the source map's metadata. Empty strings keep its saved values. |
| `DataSet` | Protected setter for `Default`, `Custom`, or `Melee`. |
| `DataVersion` | Protected setter for `ReignOfChaos`, `FrozenThrone`, or `ForsakenKingdom`. If you set neither this nor `DataSet`, the map keeps the ones World Editor saved. |
| `Melee` | Protected setter for World Editor's melee flag. |
| `Components` | Protected `List<GameComponent>` for starting game components. |
| `PlayerComponents` | Protected `List<Func<PlayerComponent>>` for per-player starting components. |
| `Slots` | Protected `List<Slot>` for fixed player and team configurations, or `Slots.Open(count)` for an open lobby. |
| `SaveFolder`, `SaveKey` | Settings for player files and saves. |
| `StartCovered` | Starts the map with a black screen and no HUD until `Game.LiftCover()`. |
| `HeroConstants` | What a hero's attributes give. |

The lists have no setter. Use `Add`, and `Clear` first to drop what a parent class listed.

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
| `Scope.Run(IEnumerable<Wait> steps)` | Plays a method step by step and returns its `Sequence`. |
| `Scope.Child()` | A scope of your own that ends with this one, or when you end it. |
| `Scope.Share(...)`, `Scope.ReadFile(...)`, `Scope.Load<T>(...)` | Share local values, read player files, and load saves. |
| `Scope.Command(name, heard)`, `Scope.Chat(heard)` | Listen for a chat command or for every chat line. |

Game and player scopes last for the game. Use a game component to create a scope you can end, such as a round. A unit's `Owner` refers to its player, while `Parent` refers to its lifetime scope.

## Actors and widgets

`Actor` provides `ComponentCount`, `Get<T>()`, `GetAll<T>()`, `Has<T>()`, `Remove(Component)`, `Remove<T>()`, and `RemoveAll<T>()`. Concrete actor types provide `Add<T>(T component, Scope? heldBy = null)` for their own component base class.

### Game

| Member | Description |
| --- | --- |
| `Game.Instance` | The game actor and game-long scope. |
| `Game.Time`, `Game.TimeOfDay` | Time on the game clock in seconds and the current game-day hour. |
| `Game.IsDay`, `Game.DaySpeed`, `Game.DayStopped` | Read and control the day. |
| `Game.Random` | The synchronized game random source. |
| `Game.Print(text)`, `Game.Log(text)` | Display a message or write to the runtime log. |
| `Game.Over(winners)`, `Game.Draw()` | End the game with a winning team or player, or a draw. |
| `Game.WorldBounds` | The whole map as a `Bounds`. |
| `Game.LiftCover(seconds)` | Takes the black screen of `StartCovered` off. |

### Player

| Member | Description |
| --- | --- |
| `Player.Get(int slot)`, `Player.One` | Get a player by zero-based slot or use the named first slot. |
| `Player.ByColor(PlayerColor.Red)` | The player in the game who has a color, or null. A slot is not a color. |
| `Player.Of(player? handle)` | Get the Moonwell player for a native handle. |
| `player.Print(text)` | Display a message to this player. |
| `player.Start`, `player.StartX`, `player.StartY` | The player's start location, as a `Vector2` or as numbers. |
| `player.Gold`, `player.Lumber` | Read and change the player's resources. `player.GiveGold(50, unit)` gives gold and shows "+50" over the unit. |
| `player.Units` | The player's units. |
| `player.LevelOf<T>()`, `player.SetLevel<T>(level)`, `player.AddLevel<T>()` | Read and change a research level for an upgrade class. |

### Unit and Hero

| Member | Description |
| --- | --- |
| `Unit.Create<T>(Player owner, float x, float y, Scope scope, float facing = 270f)` | Create a unit or hero of type `T`. The place can be a `Vector2`. `Unit.Create(typeId, owner, ...)` takes a raw type ID. |
| `Unit.Of(unit? handle)` | Return the unit wrapper, initializing it on first use as needed. |
| `unit.Owner`, `unit.TypeId` | Current owning player and current unit type ID. |
| `unit.Life`, `unit.MaxLife`, `unit.Mana`, `unit.MaxMana`, `unit.Armor` | Live values. |
| `unit.Position`, `unit.X`, `unit.Y` | Where the unit is. |
| `unit.Default`, `unit.TypeDefault` | Declared data of the unit's class, and of the type it has now. |
| `unit.OrderAt(order, x, y)`, `unit.OrderOn(order, target)`, `unit.Stop()` | Give orders. `unit.Order<T>()`, `OrderAt<T>`, and `OrderOn<T>` cast the unit's own ability. `Queue`, `QueueAt`, and `QueueOn` put an order last in the unit's queue. |
| `unit.Teleport(x, y)`, `unit.PlaceAt(x, y)` | Move at once, through pathing or without it. |
| `unit.AddAbility<T>()`, `unit.RemoveAbility<T>()`, `unit.HasAbility<T>()` | Give, take, and check abilities. |
| `unit.Stun(seconds)`, `unit.Root(seconds)`, `unit.Disarm(seconds)` | Hold the unit, or keep it from attacking, for a time or a scope. |
| `unit.Weapon(index)` | A live weapon's damage, dice, cooldown, and range. |
| `unit.AbilityOf<T>()`, `unit.Abilities` | Get a typed ability wrapper or list current abilities. |
| `unit.Apply(buff, source, heldBy:, seconds:)` | Apply a scripted buff and return the active instance. |
| `unit.Remove()`, `unit.IsGone` | Remove the unit and determine if the game object is gone. |
| `hero.SetLevel(int level, bool showEffect = true)` | Change a live hero's level. |

### Item and Destructable

Use `Item.Create<T>(x, y, scope)` to place an item on the ground, or `Item.Create<T>(unit, scope)` to give it to a unit. `item.Carry` is the scope that holds effects while the item is carried. Use `Destructable.Create<T>(x, y, scope, facing, scale, variation)` for a destructable.

`Item.Of(item? handle)` and `Destructable.Of(destructable? handle)` wrap existing handles. Read `IsGone` to check whether the underlying widget has been removed. `item.PlaceAt(x, y)` moves an item, and `IsHidden` hides and shows a destructable.

## Components and reactions

`Component.Actor` is available from `OnAdded` onwards. Override `OnAdded` and `OnRemoved` for setup and cleanup. Game and player components derive from `MapComponent`, which provides map-level hooks. `Buff` derives from `UnitComponent`.

See [Actors, Components & Reactions](/moonwell/components-and-reactions/#reactions) for common reaction signatures and dispatch order. [MapComponent source](https://github.com/wc3-dev/moonwell/blob/main/src/Moonwell/Actors/MapComponent.cs)

## Abilities, buffs, and timers

| Type | Common members |
| --- | --- |
| `Ability` | `OnCasting`, `OnCast`, `OnFinished`, `OnLearned`, `OnLost`, `CooldownLeft`, `Cooldown`, `ManaCost`, `Range`, `CastTime`, `LevelCount`, `CanTarget`, `Disable`, `Enable`. |
| `Cast` | `Ability`, `Caster`, `Target`, `X`, `Y`, `Level`, `TookEffect`, `RanToEnd`, `Ended`, `CastSeconds`, `ChannelSeconds`, `Refuse(string text)`. |
| `Buff` | `Duration`, `Tick`, `Stacking`, `Strength`, `IsHarmful`, `IsCrowdControl`, `EndsOnDeath`, `Source`, `Remaining`, `OnApply`, `OnTick`, `OnExpire`. |
| `Timer` | `Interval`, `IsPeriodic`, `Remaining`, `End()`. |
| `Damage` | `Target`, `Source`, `Amount`, `Tag`, `IsAttack`, `IsArea`, `Power`. |

See [Abilities, Buffs & Timers](/moonwell/abilities-buffs-and-timers/) for the hook lifecycles and stacking options. For code inside `Local.For`, consult the [multiplayer rules](/moonwell/multiplayer/) and the API's `LocalSafe` or `MachineLocal` contract.

## Multiplayer, collections, and utilities

- `Local.For(Player player, Action action)` runs the action on the chosen player's machine.
- `new Dice(seed)` is a random generator of its own that gives the same numbers on every machine and in .NET tests.
- `Ticks.Create(scope, perSecond: 30)` runs many small systems on one timer in a fixed order.
- `RealTime.Now` is a shared real-world clock. `RealTime.LocalNow` is one machine's own.
- Every `Dictionary` and `HashSet` lists in the order of adding, on every machine. See [Deterministic iteration](/moonwell/multiplayer/#deterministic-iteration).
- `Vector2`, `Vector3`, `Bounds`, `Angles`, and `Maths` are in core. See [Maths](/moonwell/maths/).
- `ObjectTypes` resolves declared and standard object IDs. See [Objects & Natives API](/moonwell/reference/objects-and-natives/#object-types-and-ids).
