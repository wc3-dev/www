---
title: Objects
description: Declare Warcraft III objects in C# with explicit IDs, typed fields, and build-time validation.
---

## Declaring an object

Reference `Moonwell.Objects` and import its namespace with `using Moonwell.Objects;`. Standard object classes are grouped by race and kind. For example, `Human.Units.Paladin`, `Human.Abilities.HolyLight`, and `Human.Upgrades.Defend` refer to the Human groups. Items, destructables, and doodads are under `Items`, `Destructables`, and `Doodads`.

Derive from the closest standard object and set the fields you want to change on `Default` in the constructor. An unset field keeps the base object's value for the map's balance settings.

```csharp
using Moonwell;
using Moonwell.Objects;

[ObjectId("h001")]
public sealed class Guard : Human.Units.Footman
{
    public Guard()
    {
        Default.Name = "Guard";
        Default.MaxLife += 100;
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
        Default.Name = "Smite";
        Default.Damage = Levels(75f, 150f, 225f);
        Default.Describe("Smite", tip => $"Deals {tip[Default.Damage]} damage and stuns the target.");
    }
}
```

Call `Default.Describe` after assigning the fields it reads. Moonwell formats the per-level and learn tooltips from those values.

### Object lists and references

Use typed operations on object lists. For example, `Default.HeroAbilities.Replace<Human.Abilities.HolyLight, Smite>()` swaps Holy Light for Smite. `Default.Trains.Add<Guard>()` adds a trainable unit, and `Default.Requires.Set<MyStronghold>()` sets the whole list. Single-object reference fields use `Set<T>()` and `Clear()`. An ability's summoned unit has a value for each level, as in `Default.SummonedUnitType[2].Set<Guard>()`.

A requirement counts exact unit types. A class based on the Stronghold does not meet a requirement for a Stronghold, so name your own class in the requirement.

### Taking parts of another unit

`CopyFrom` puts the attack, the look, or the sounds of another unit or hero class on yours. Lines after it win over it.

```csharp
[ObjectId("H0mk")]
public sealed class Marksman : Human.Units.Paladin
{
    public Marksman()
    {
        Default.CopyFrom<Human.Units.Rifleman>(CopyParts.Attack | CopyParts.Look);
        Default.AttackRange = 700;
    }
}
```

### Rules for object constructors

- Set object fields on `Default` and add starting components with `Components.Add(...)` in the constructor. Setting a `Default` field anywhere else is MW0054.
- Write `Default.MaxLife`, not `MaxLife`. Without `Default.` the name is the live value of one unit, which a constructor does not have. That is MW0012.
- Put game actions in a reaction such as `OnCreated`, `OnLearned`, `OnAdded`, or `OnGameStart`. The build evaluates constructors before a game exists.
- Declare a unit's level with `Default.Level`. A hero starts at level 1, so use `hero.SetLevel(5)` in the game.
- Compute what you like, but call nothing of the game's, not even through a method of your own. That is MW0012 too, and it names the call and the way to it.
- Use `[BeyondLimits(nameof(Fields.MaxLife))]` when intentionally exceeding a supported editor limit. The attribute lifts limits on ranges, lengths, and counts. Choice values and other constraints still apply.

## Object IDs and replacements

Every new concrete object declaration needs an explicit `[ObjectId("...")]`. Use four ASCII characters, without a comma. A hero ID starts with an uppercase letter and another unit's ID with a lowercase letter. IDs are case-sensitive. Keep the ID when renaming a class so existing map placements and object references still refer to the same type.

A standard buff that Moonwell displays through a carrier also declares that ability's ID, for example `[ObjectId("B001", Carrier = "A002")]`. Keep carrier IDs free of other declarations. See [Buffs](/moonwell/abilities-buffs-and-timers/#buffs) for the difference between scripted buffs and buffs applied by the game.

### Replacing a standard object

Add `[Replaces]` to use the standard object's ID and change that type everywhere the map uses it. You can subclass `Human.Units.Footman` with `[Replaces]` to change the stock Footman. A buff replacement that needs a carrier uses `[ObjectId(Carrier = "A002")]` to supply just the carrier ID.

Run `moonwell objects` to list your declared IDs, classes, and base types. `moonwell objects show Human.Units.Rifleman` prints the values a standard class starts with, under the names you write them by. Run `moonwell objects --to-map` with World Editor closed when you want to place those objects in the editor.

## Reading declared fields in the game

A member of a unit, hero, item, or destructable is always its live value. `Default` always holds what its class declares.

```csharp
using Moonwell;
using Moonwell.Objects;

[ObjectId("H002")]
public sealed class Warlord : Human.Units.Paladin
{
    public Warlord()
    {
        Default.MaxLife += 200;      // what every Warlord starts with
        Default.GoldCost = 450;      // a field with no live value is on Default only
    }

    public override void OnKill(Unit killedUnit)
    {
        MaxLife += 10;               // this Warlord's maximum, from now on
        Owner.Print("Started with " + Default.MaxLife);
    }
}
```

| To read | Write |
| --- | --- |
| What a live object's class declares | `unit.Default.MaxLife` |
| The same from the class alone | `Unit.DefaultOf<Warlord>().MaxLife`, `Item.DefaultOf<T>()` |
| A field with no live value, from the class alone | `StandardHero.DefaultOf<Warlord>().GoldCost`, or `StandardUnit` and `StandardItem` |
| The type a unit has now, after a morph or upgrade | `unit.TypeDefault` |

Change the type in its constructor, or change the live instance through its own members. A setup helper that several classes share takes the fields, such as `StandardUnit.Fields`, and each constructor calls it with `Default`.

Abilities, buffs, upgrades, destructables, and doodads have a `Default` too. Read an ability's through `unit.AbilityOf<T>().Default`. `DefaultOf<T>()` is for units, heroes, and items.

### Doodads and upgrades

Doodads and upgrades represent object types. Doodads can be placed in World Editor and animated in an area with `Doodad.PlayAnimation<T>(x, y, radius, name)`.

Use `player.LevelOf<T>()`, `player.SetLevel<T>(level)`, or `player.AddLevel<T>()` with an upgrade class. An upgrade can override `OnResearched(Player player, int level)` to react when a player gains a level. The same upgrade instance receives the reaction for each player, so keep player-specific state on the player or a player component.

## Reusing units

Add `[Pooled]` to a unit class to keep its units when you remove them alive, and have `Unit.Create` give them out again. Making a unit costs the game about ten times what showing a kept one does, so this helps with waves. Moonwell puts back what a map changed through its members, and removes a unit it cannot restore. Dead units, heroes, illusions, and summoned units are never kept.

See [Objects & Natives API](/moonwell/reference/objects-and-natives/) for more about generated classes and raw IDs.
