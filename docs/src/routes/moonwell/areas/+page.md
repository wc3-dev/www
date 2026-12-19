---
title: Areas
description: Run code when units enter, stay in, and leave a part of the map with Moonwell.Areas.
---

## Add the package

```xml
<PackageReference Include="Moonwell.Areas" Version="0.67.0" />
```

It brings `Moonwell.Maths` with it. The types are in the `Moonwell` namespace.

## Declare an area

An `Area` is a game component. Set its `Shape` in the constructor and override the reactions you need. This one uses a World Editor region named `Shop`.

```csharp
using Moonwell;

public sealed class ShopFloor : Area
{
    public ShopFloor()
    {
        Shape = AreaShape.Region("Shop");
        Tick = 1f;
    }

    public override bool Accepts(Unit unit) => unit is Hero;

    public override void OnUnitEntered(Unit enteringUnit)
    {
        enteringUnit.Owner.Print("Welcome.");
        enteringUnit.Apply(new Rested(), heldBy: Stay(enteringUnit));
    }

    public override void OnUnitStays(Unit stayingUnit) => stayingUnit.Life += 20f;

    public override void OnUnitLeft(Unit leavingUnit) => leavingUnit.Owner.Print("Come again.");
}

public sealed class Rested : Buff
{
}
```

Add it in the map's constructor with `Components.Add(new ShopFloor())`, or while the game runs.

```csharp
var arena = Game.Instance.Add(new Arena());
arena.End();
```

Ending an area lets every unit inside leave first.

| Reaction | When it runs |
| --- | --- |
| `Accepts(unit)` | As a unit comes inside, and again every 0.25 seconds. |
| `OnUnitEntered(unit)` | An accepted unit is inside. |
| `OnUnitStays(unit)` | Every `Tick` seconds for each unit inside. A `Tick` of 0 never runs it. |
| `OnUnitLeft(unit)` | The unit leaves, dies, is hidden or loaded, is no longer accepted, or the area ends. |

Set `RecheckAccepts = false` in the constructor when the answer for a unit never changes. Units with Locust count, so filter dummies in `Accepts`.

## Shapes

| Shape | Covers |
| --- | --- |
| `AreaShape.Region("Shop")` | A World Editor region, by name. The build fails when the map has no region of that name. |
| `AreaShape.Rect(bounds)` | A `Bounds`. |
| `AreaShape.Circle(center, radius)` | A circle. |
| `AreaShape.Polygon(polygon)` | A `Polygon`. |
| `AreaShape.Cells(points)` | The whole 32 by 32 cells that hold the points. |
| `AreaShape.Of(a, b)` | Several shapes as one area. |

```csharp
using Moonwell;

public sealed class Arena : Area
{
    public Arena()
    {
        Shape = AreaShape.Of(
            AreaShape.Circle(new Vector2(0f, 0f), 900f),
            AreaShape.Rect(Bounds.FromCenter(new Vector2(0f, 1200f), new Vector2(512f, 1024f))));
    }
}
```

The game tracks areas in cells of 32, so a unit can enter or leave within a cell of the drawn edge. `Contains` tests the true shape.

## The scope of a stay

`Stay(unit)` is a scope that lasts from the unit's `OnUnitEntered` until it leaves. Hold a buff, component, or timer with it and you need no cleanup in `OnUnitLeft`. A buff that two areas give this way lasts until the unit has left both.

A timer made with plain `After` or `Every` belongs to the area. Make one on `Game.Instance` when it should outlive the area.

## Reading an area

| Member | What it gives |
| --- | --- |
| `Units` | The units inside. |
| `Has(unit)` | Whether the unit is inside. |
| `Since(unit)` | The seconds the unit has been inside, or 0 when it is not. |
| `Contains(x, y)` | Whether a point lies in the shape. |
| `Bounds` | The smallest `Bounds` around the shape. |

Adding an area looks through every unit in the game once to find those already inside. On a map with thousands of units, reuse an area where you can. For something that reacts to a moving unit, such as an aura, use an [interaction](/moonwell/interactions/).

[Areas in the Moonwell guide](https://github.com/wc3-dev/moonwell/blob/v0.67.0/docs/guide/simulation.md#areas)
