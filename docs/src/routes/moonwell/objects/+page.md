---
title: Objects
description: Declare Warcraft III objects in C# with explicit IDs, typed fields, and build-time validation.
---

## Declaring an object

Reference `Moonwell.Objects` and import its namespace with `using Moonwell.Objects;`. Standard object classes are grouped by race and kind. For example, `Human.Units.Paladin`, `Human.Abilities.HolyLight`, and `Human.Upgrades.Defend` refer to the Human groups. Items, destructables, and doodads are under `Items`, `Destructables`, and `Doodads`.

Derive from the closest standard object and set the fields you want to change in the constructor. An unset field keeps the base object's value for the map's balance settings.

```csharp
using Moonwell;
using Moonwell.Objects;

[ObjectId("h001")]
public sealed class Guard : Human.Units.Footman
{
    public Guard()
    {
        Name = "Guard";
        MaxLife += 100;
    }
}
```

Create an instance during gameplay with `Unit.Create<Guard>(player, x, y, Game.Instance)`. A declaration's constructor defines object data. Moonwell calls it while building and when it creates the corresponding runtime instance.

## Setting fields

An editor that shows the package's XML documentation can display the World Editor label, field ID, and permitted values for a property. A field without a generated property name can be set with `Set` and its raw field ID. Match the field's exact type, such as `int`, `float`, or a particular choice enum.

### Per-level fields

For a field with one value per level, use `Levels(...)` with exactly the number of levels the object has, or `PerLevel(level => ...)` to calculate the values. A single value is also accepted where the field supports one value across all levels.

```csharp
[ObjectId("A001")]
public sealed class Smite : Human.Abilities.StormBolt
{
    public Smite()
    {
        Name = "Smite";
        Damage = Levels(75f, 150f, 225f);
        Describe("Smite", tip => $"Deals {tip[Damage]} damage and stuns the target.");
    }
}
```

Call `Describe` after assigning the fields it reads. Moonwell formats the per-level and learn tooltips from those values.

### Object lists and references

Use typed operations on object lists. For example, `HeroAbilities.Replace<Human.Abilities.HolyLight, Smite>()` swaps Holy Light for Smite. `Trains.Add<Guard>()` adds a trainable unit. Single-object reference fields use `Set<T>()`, such as `Requires.Set<MyStronghold>()`.

### Rules for object constructors

- Set object fields and assemble starting components in the constructor.
- Put game actions in a reaction such as `OnCreated`, `OnLearned`, `OnAdded`, or `OnGameStart`. The build evaluates constructors before a game exists.
- Use `[BeyondLimits(nameof(MaxLife))]` when intentionally exceeding a supported editor limit. The attribute lifts limits on ranges, lengths, and counts. Choice values and other constraints still apply.

## Object IDs and replacements

Every new concrete object declaration needs an explicit `[ObjectId("...")]`. Use four ASCII characters, without a comma. A hero ID starts with an uppercase letter and another unit's ID with a lowercase letter. IDs are case-sensitive. Keep the ID when renaming a class so existing map placements and object references still refer to the same type.

A standard buff that Moonwell displays through a carrier also declares that ability's ID, for example `[ObjectId("B001", Carrier = "A002")]`. Keep carrier IDs free of other declarations. See [Buffs](/moonwell/abilities-buffs-and-timers/#buffs) for the difference between scripted buffs and buffs applied by the game.

### Replacing a standard object

Add `[Replaces]` to use the standard object's ID and change that type everywhere the map uses it. You can subclass `Human.Units.Footman` with `[Replaces]` to change the stock Footman. A buff replacement that needs a carrier uses `[ObjectId(Carrier = "A002")]` to supply just the carrier ID.

Run `moonwell objects` to list your declared IDs, classes, and base types. Run `moonwell objects --to-map` with World Editor closed when you want to place those objects in the editor.

## Reading declared fields in the game

Use `Unit.Default<Guard>()`, `Item.Default<T>()`, or the live unit's or item's `Default` to read its declared object data. For example, `guard.Default.MaxLife` reads the configured value and `guard.Life` reads its current life. Treat the default object as read-only. Make a change for the type in its constructor or change the live instance through its runtime API.

Read an ability's declared fields through `unit.AbilityOf<T>()`. `Default<T>()` is for units, heroes, and items. A destructable's fields can be read on a live instance.

### Doodads and upgrades

Doodads and upgrades represent object types. Doodads can be placed in World Editor and animated in an area with `Doodad.PlayAnimation<T>(x, y, radius, name)`.

Use `player.LevelOf<T>()`, `player.SetLevel<T>(level)`, or `player.AddLevel<T>()` with an upgrade class. An upgrade can override `OnResearched(Player player, int level)` to react when a player gains a level. The same upgrade instance receives the reaction for each player, so keep player-specific state on the player or a player component.

See [Objects & Natives API](/moonwell/reference/objects-and-natives/) for more about generated classes and raw IDs.
