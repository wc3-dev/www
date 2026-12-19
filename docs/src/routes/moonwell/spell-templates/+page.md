---
title: Spell templates
description: Ready spells to inherit, such as a bolt, a wave, a dash, a leap, a blast, a pulsing channel, a chain, and a summon, with Moonwell.Spells.
---

## Add the package

```xml
<PackageReference Include="Moonwell.Spells" Version="0.67.0" />
```

Its types are in the `Moonwell.Spells` namespace. It brings `Moonwell.Objects` and `Moonwell.Physics` with it. Each template is an ability class to inherit and set numbers on. It is built on a Channel ability, whose targeting the template sets.

```csharp
using Moonwell;
using Moonwell.Spells;

[ObjectId("A0F1")]
public sealed class Firebolt : Bolt
{
    public Firebolt()
    {
        Default.Name = "Firebolt";
        Model = @"Abilities\Weapons\RedDragonBreath\RedDragonMissile.mdl";
        Damage = new PerLevel(75f, 150f, 225f); // or Damage = 75f at every level
    }

    public override void OnHit(Cast cast, Unit target) => target.Apply(new Burn(), cast.Caster);
}
```

The class adds what the game needs as fields on `Default`: its name, icon, hotkey, and levels, and an Area of Effect for the targeting circle. A template class has Channel's 3 levels. A class whose levels hold one value sets `Default.LevelCount = 1` first in its constructor, or the build fails. The template's own numbers need nothing, because a level past the last number takes the last.

## The templates

| Template | What it does | Its numbers |
| --- | --- | --- |
| `Bolt` | A missile at a unit, which it follows, or at a place. Hits the first unit. | `Model`, `Speed` (900), `Arc`, `TurnRate` |
| `Wave` | Goes out along the ground and hits each unit it passes once. | `Model`, `Speed` (900), `Distance` (800), `Radius` (100) |
| `Dash` | The caster rushes towards the place, hitting each unit it passes once. | `Distance` (600), `Seconds` (0.4), `Radius` (100) |
| `Leap` | The caster jumps in an arc and slams where it lands. | `Speed` (800), `Radius` (250), `Model` |
| `Blast` | Hits everything near the place once. `AroundCaster` is for no target. | `Radius` (250), `Model`, `AroundCaster` |
| `PulseChannel` | Hits near the place at once and every `Interval` while it channels (5 seconds). | `Interval` (1), `Radius` (250), `Model`, `AroundCaster` |
| `Chain` | Hits the target, then jumps to the nearest unit not hit yet. | `Jumps` (3), `JumpRange` (500), `Falloff` (0.85), `Delay` (0.2), `Look` |
| `Summon<T>` | Summons units of class `T` in front of the caster. | `Count` (1), `Lifetime` (60), `Limit` (0), `DiesWithSummoner` |

A number is a `PerLevel`. `Radius = new PerLevel(200f, 300f, 400f)` gives one for each level, and a plain number is one for every level. Read one with `Radius.At(cast.Level)`. A whole number such as `Count = 3` is read as `(int)Count.At(level)`. The tooltip takes the numbers as it takes a field, so a number is written once:

```csharp
[ObjectId("A0F2")]
public sealed class Mend : Blast
{
    public Mend()
    {
        Default.Name = "Mend";
        Heal = 40f;
        Affects = Affected.Allies;
        Radius = new PerLevel(200f, 300f, 400f);
        Default.Describe("Mend", tip => $"Heals {tip[Heal]} within {tip[Radius]}.");
    }
}
```

## What every template does to a hit

Every template but `Summon<T>` deals `Damage` to each unit it hits, from the caster, with the ability as the hit's tag. The damage is magic unless `DamageKind` says otherwise. It then gives `Heal`, and runs `OnHit`. With [Damage](/moonwell/damage/) started, the heal goes through that package's stages. Without it the life is added, never past the most. A hit with neither number is `OnHit` alone.

| Member | Use |
| --- | --- |
| `Affects` | Whose units the default `CanHit` takes: `Affected.Enemies` unless set, `Allies` (the caster's player's units, the caster among them, and allied players' units), or `Everyone`. |
| `CanHit(cast, target)` | Override it to refuse units. By default it takes living units that are not invulnerable and have no Locust, and the unit the cast is ordered at. |
| `OnHit(cast, target)` | Runs for each unit hit, after the damage and heal. |
| `Hit(cast, target, scale, area)` | For a class that does its own work in `OnCast`: the damage and heal at the cast's level, then `OnHit`. `scale` is a share of both, and `area: true` marks the hit as an area's. |
| `JumpNumber` | In a `Chain`'s `OnHit`: 0 for the unit the cast is ordered at, 1 for the first jump, and so on. The falloff is already worked out. |

Neutral Passive's units are no enemy and no ally, so an area and a jump leave them out, as the game's Chain Lightning does. A bolt or a chain ordered at one hits it. A `Bolt` flies on past a unit it cannot hit.

A `Bolt` and a `Chain` cast at a unit write `Affects` to the ability's Targets Allowed. The game then refuses an order at a unit of the other side, or an invulnerable one, before the spell costs any mana. A `CanHit` of your own that refuses the unit the cast is ordered at does not refuse the order: the mana goes at the cast and nothing is hit.

`Bolt`, `Wave`, `Dash`, and `Leap` leave the caster out, as what travels away from it hits what it passes, unless the cast is ordered at the caster. `Blast`, `PulseChannel`, and a `Chain`'s jump take it.

## Examples

```csharp
[ObjectId("A0F3")]
public sealed class Arc : Chain
{
    public Arc()
    {
        Default.Name = "Arc";
        Damage = 100f;
        Jumps = 4;
        Falloff = 0.8f;
    }
}

[ObjectId("A0F4")]
public sealed class Rush : Dash
{
    public Rush()
    {
        Default.Name = "Rush";
        Damage = 50f;
        Distance = 700f;
    }
}

[ObjectId("A0F7")]
public sealed class Nova : PulseChannel
{
    public Nova()
    {
        Default.Name = "Nova";
        Damage = 20f;
        AroundCaster = true;
        Default.DisableOtherAbilities = Levels(false, false, false);
    }
}
```

Order a template spell from code with `unit.Order<T>()`, `OrderAt<T>(x, y)`, or `OrderOn<T>(target)`. The order must fit what the spell takes as a target. The game refuses a point order for a spell with no target, and a development build says which call fits.

```csharp
hero.OrderOn<Firebolt>(enemy);
hero.OrderAt<Shockwave>(enemy.X, enemy.Y);
```

A class of yours that sets no `BaseOrderID` gets one of its own from the build, so two Channel abilities on one unit do not share an order.

### Summons

`Summon<T>` summons units of class `T` in front of the caster. `Lifetime` is the game's timed life, so the summon dies with no killer when it runs out. `Limit` above 0 keeps at most that many from the caster, and a summon past it kills the oldest. With `DiesWithSummoner` the summons die when the caster dies or leaves the game.

```csharp
[ObjectId("A0F8")]
public sealed class Howling : Summon<SpiritWolf>
{
    public Howling()
    {
        Default.Name = "Howling";
        Count = 2;
        Lifetime = 40f;
        Limit = 4;
        DiesWithSummoner = true;
    }
}
```

From code, `unit.Summon<T>(x, y, seconds, scope, limit: 3, diesWithSummoner: true)` makes a summon as the game's own are made. It has the summoned type, so a dispel hurts it. `summon.Summoner` is the unit that summoned it and `unit.Summons` the living ones. `OnSummon` runs on the summoner's class and `OnUnitSummoned` on the game's components.

## Things to know

- A template's cast point and Follow Through Time are 0, so the cast ends at once. `PulseChannel` is the exception, with 5 seconds unless set.
- What a template sends out (a missile, a jump, the next link of a chain) belongs to the ability, so it goes on after an instant cast has ended. `PulseChannel`'s pulses belong to the cast and stop with the channel.
- `PulseChannel` locks its caster while it channels. The game's Channel has `DisableOtherAbilities` on, so the game refuses the unit's orders to cast another ability, `unit.CanCast<T>()` still answers true, and `unit.Order(Orders.Stop)` changes nothing. Set `Default.DisableOtherAbilities = Levels(false, false, false)`, as `Nova` does above, when a pulse should not lock or a player should be able to break it off. A stop then ends it at once.
- Each template's button sits at the bottom row's left (0, 2). Two on one unit need a Button Position of their own.
- `Dash` and `Leap` move the caster as a knockback does, so trees, buildings, cliffs, and walls stop them short.
- A template's numbers are read inside `Local.For`. `OnCast`, `CanHit`, and `OnHit` are not for it (MW0001).

See [Missiles and physics](/moonwell/physics/) for what the missile templates are built on.

[Spell templates in the Moonwell guide](https://github.com/wc3-dev/moonwell/blob/v0.67.0/docs/guide/simulation.md#spell-templates)
