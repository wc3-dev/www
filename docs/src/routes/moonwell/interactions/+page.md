---
title: Interactions & Finding
description: Build auras and proximity effects, place gizmos, and find nearby units, items, and destructables with Moonwell.Interactions.
---

## Add the package

```xml
<PackageReference Include="Moonwell.Interactions" Version="0.67.0" />
```

It brings `Moonwell.Maths` with it. The types are in the `Moonwell` namespace.

## Interactions

An `Interaction<THolder, TOther>` belongs to one object and pairs with others that come within its range. Set `Range` and `Tick` in the constructor and override the reactions you need.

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

Start it with `Interact` and a scope. It ends with that scope or with its holder.

```csharp
unit.Interact(new FireAura(), scope);
```

| Reaction | When it runs |
| --- | --- |
| `Accepts(other)` | Before a meeting and again before each tick. Returning false parts the pair. |
| `OnMeet(pair)` | The two come within range. |
| `OnTick(pair)` | Every `Tick` seconds while they stay in range. |
| `OnPart(pair)` | Once, when the pair ends. |

Set `RecheckAccepts = false` when the answer never changes for a pair. `Accepts` is then asked only before a meeting.

### Pairs

A `Pair` is a scope. A timer, buff, or component held by it ends when the two part. With several auras that give the same buff, the buff ends with its last holder.

```csharp
using Moonwell;

public sealed class FrostAura : Interaction<Unit, Unit>
{
    public FrostAura()
    {
        Range = 600f;
    }

    public override void OnMeet(Pair pair)
    {
        pair.Other.Apply(new Chilled(), Holder, heldBy: pair);
    }
}

public sealed class Chilled : Buff
{
    public Chilled()
    {
        IsHarmful = true;
    }
}
```

A pair also has `Distance`, `Angle`, `Since`, and `Data`, a cooldown of its own with `TryCooldown(seconds)`, and `Pause`, `Resume`, `Wait`, and `Stop`.

When two units each hold the same interaction and are in range of each other, they make two pairs, one from each side. For an effect that should happen once, compare `Holder.Serial` with `pair.Other.Serial` and act from one side only.

### What counts as in range

Range is flat and measured from center to center. A unit takes part while it is alive, visible, and not loaded in a transport. A visible item on the ground, a living destructable, and a gizmo take part too. Units with Locust also pair, so filter dummies in `Accepts`.

## Gizmos

A gizmo is an object of your own with a place and an owner and no game unit behind it. Use one for a healing well, a trap, or a capture point.

```csharp
using Moonwell;

public sealed class HealingWell : Gizmo
{
    protected override void OnCreated() => Interact(new WellAura(), this);
}

public sealed class WellAura : Interaction<HealingWell, Unit>
{
    public WellAura()
    {
        Range = 400f;
        Tick = 1f;
    }

    public override bool Accepts(Unit other) => !other.Owner.IsEnemy(Holder.Owner);

    public override void OnTick(Pair pair) => pair.Other.Life += 15f;
}
```

```csharp
var well = Gizmo.Create(new HealingWell(), x, y, Game.Instance, player);
```

A gizmo has `X`, `Y`, `Z`, `Position`, and `Owner`, an `OnTick` reaction that runs every `Tick` seconds, and components that derive from `GizmoComponent`. End it with `Remove()`.

## Finding things

`Find` searches for units, items, destructables, and gizmos by type.

| Call | What it finds |
| --- | --- |
| `Find.InRange<T>(x, y, range)` | Everything within a circle. |
| `Find.InRect<T>(bounds)` | Everything within a `Bounds`. |
| `Find.InPolygon<T>(polygon)` | Everything within a `Polygon`. |
| `Find.AlongLine<T>(from, to, width)` | Everything along a line. |
| `Find.Closest<T>(x, y, maxRange)` | The nearest one, or null. |
| `Find.Closest<T>(x, y, count, maxRange, results)` | The nearest few, into a list. |
| `Find.ClosestTree(x, y, maxRange)` | The nearest living tree, or null. |

Each takes an optional filter as its last argument. The calls that return a list also have a form that fills a list you keep. Use that form in code that runs every tick.

```csharp
foreach (var enemy in Find.InRange<Unit>(x, y, 500f, u => caster.Owner.IsEnemy(u.Owner)))
{
    caster.Damage(enemy, 50f);
}

var tree = Find.ClosestTree(unit.X, unit.Y, 800f);
tree?.Kill();
```

Without the package, core has `Unit.InRange`, `Item.InRange`, and `Destructable.InRange`.

## Trees that regrow

`Regrow` is a destructable component that brings a destructable back after each death.

```csharp
Find.ClosestTree(x, y, 600f)?.Add(new Regrow(30f));
```

## Cost and tuning

- The first interaction or `Find` that asks for units takes in every unit on the map at once. Ask once in `OnGameStart` with `Find.InRange<Unit>(0f, 0f, 0f);` to pay for it at the start.
- Asking for destructables takes in every destructable on the map. Use `ClosestTree` when you need one tree. Ask for `Unit` or a gizmo class, since `Actor` and `Widget` ask for every kind.
- Keep a range to what the effect needs. A search reads every grid cell in its box.
- Set `Interactions.CellSize`, `CellCheck`, `Slack`, and `Step` in the map's constructor. The defaults are 128, 0.1, 64, and 1/32.
- `Find` is allowed inside `Local.For`. It only finds objects Moonwell already knows, so run the same kind of search once outside the block first.

For parts of the map that units enter and leave, see [Areas](/moonwell/areas/).

[Interactions in the Moonwell guide](https://github.com/wc3-dev/moonwell/blob/v0.67.0/docs/guide/simulation.md#interactions-and-finding)
