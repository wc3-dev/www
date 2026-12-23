---
title: Objects & Natives API
description: Generated standard objects, typed fields, object IDs, and Warcraft III native bindings.
---

## Moonwell.Objects

Import `Moonwell.Objects` to use generated Warcraft III object classes. Race groups expose nested types by kind. For example, `Human.Abilities.StormBolt` and `Orc.Units.Stronghold` are different kinds of standard object accessed through the same namespace.

| Kind | Example | Runtime base |
| --- | --- | --- |
| Unit or hero | `Human.Units.Footman`, `Human.Units.Paladin` | `Unit`, `Hero` |
| Ability | `Human.Abilities.StormBolt` | `Ability` |
| Buff | `Other.Buffs.StunnedBPSE` | `Buff` |
| Upgrade | `Human.Upgrades.Defend` | `Upgrade` |
| Item | `Items.ClawsOfAttack15` | `Item` |
| Destructable | `Destructables` group | `Destructable` |
| Doodad | `Doodads` group | `Doodad` |

Some objects share an in-game name. Generated names use the raw ID suffix to disambiguate, such as `Orc.Abilities.ShockwaveAOs2`. Hover the type or use Go to Definition to check its ID and standard field values.

## Object types and IDs

| Member | Purpose |
| --- | --- |
| `[ObjectId("h001")]` | Declare the ID of a new object. |
| `[ObjectId("B001", Carrier = "A002")]` | Declare a buff's ID and the ID of its hidden carrier ability. |
| `[Replaces]` | Use the standard object's ID and replace its data and behavior. |
| `[BeyondLimits(nameof(Fields.MaxLife))]` | Opt a declared field out of applicable editor limits. |
| `[Pooled]` | Keep a unit class's units for reuse when they are removed alive. |
| `[Allow("MWB0001")]` | Silence a [build warning](/moonwell/reference/diagnostics/#build-errors-and-warnings) by its code, on a class or a namespace. |
| `ObjectTypes.IdOf<T>()` | Resolve a registered object's type ID. Call it anywhere, also in the map's constructor and in a static field. |
| `ObjectTypes.FourCC(code)`, `ObjectTypes.IdText(id)` | Convert four characters to the game's integer ID, and back. |
| `ObjectTypes.TrainsOf(id)` | List the unit types a type trains. |
| `ObjectTypes.NameOf(id)`, `ObjectTypes.IconOf(id)` | Ask the game for a name or icon by ID where the engine provides one. Read these inside `Local.For`. |

## Field APIs

- Set declared fields on `Default` in the constructor. Use `Levels(...)` and `PerLevel(...)` for values that change by level.
- `Default.CopyFrom<Human.Units.Rifleman>(CopyParts.Attack | CopyParts.Look)` takes the attack, look, or sounds of another unit or hero class.
- Use typed list operations such as `Default.HeroAbilities.Replace<TOld, TNew>()` and `Default.Trains.Add<T>()`. Use `Set<T>()` on a single-object reference. `Add("tec1")` and `Set("tec1")` name an object no class stands for.
- `Default.Set` sets a field by its ID, for fields with no generated property. For example, `Default.Set("ua1b", 15)` sets an integer field. MW0049 flags incompatible types for recognized fields.
- `Unit.DefaultOf<T>()`, `Hero.DefaultOf<T>()`, and `Item.DefaultOf<T>()` read the declared values that a live object also has. `StandardUnit.DefaultOf<T>()`, `StandardHero.DefaultOf<T>()`, and `StandardItem.DefaultOf<T>()` read every declared field.
- `unit.Default` reads the declared values of a live object's class. Use a runtime property such as `unit.Life` to change the live instance.
- `StandardUnit.Fields`, `StandardAbility.Fields`, and their siblings are the types of `Default`. Use them for the parameter of a setup helper that several classes share.
- Some looks, such as a unit's scale, differ by graphics mode. `Default` reads the Reforged value on every machine.

The [Objects guide](/moonwell/objects/) has full examples for declaring objects and placing them in World Editor.

## Moonwell.Natives

The `Moonwell.Natives` package exposes the Warcraft III functions and handle types to C#. Import `Moonwell` and qualify calls with `Natives.`. For example, `Natives.GetUnitX(unit.Handle)` reads a native unit's X coordinate. The analyzer rejects `using static Moonwell.Natives` because native names can shadow runtime types such as `Player`.

Use Moonwell's runtime APIs when you need Moonwell to track lifetimes or dispatch reactions. Direct native calls still obey the [multiplayer rules](/moonwell/multiplayer/).

[Generated native bindings](https://github.com/wc3-dev/moonwell/blob/main/src/Moonwell.Natives/Generated/Natives.g.cs) · [Standard objects package](https://github.com/wc3-dev/moonwell/tree/main/src/Moonwell.Objects)
