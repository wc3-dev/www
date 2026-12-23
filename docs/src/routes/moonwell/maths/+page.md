---
title: Maths
description: Vectors, angles, and bounds in core Moonwell, and easing, polygons, raycasts, routes, and ballistics from Moonwell.Maths.
---

## What core has and what the package adds

| Where | Types |
| --- | --- |
| Core `Moonwell` | `Vector2`, `Vector3`, `Bounds`, `Angles`, and `Maths`. They need no package. |
| `Moonwell.Maths` | `Ease`, `Polygon`, `Raycast`, `RayHit`, `Route`, and `Ballistics`. |

```xml
<PackageReference Include="Moonwell.Maths" Version="0.70.1" />
```

All the types are in the `Moonwell` namespace. A map that does not reference the package carries none of its code.

## Conventions

- Angles are in degrees, as `unit.Facing` is. 0 points along +X and 90 along +Y. Use `Angles.Sin` and `Angles.Cos` for degrees. `MathF.Sin` takes radians.
- Y grows north, so `Vector2.Up` is `(0, 1)`. In a `Vector3`, Z is height.
- `Vector2`, `Vector3`, `Bounds`, and `RayHit` are values that never change after they are made.

## Vectors and positions

Wherever a place is asked for, x and y or a `Vector2` do. `Position` gives the place of a unit, item, or destructable as a `Vector2`.

```csharp
var start = target.Position;
var end = start.Offset(caster.AngleToPoint(target), 300f);
target.PlaceAt(Vector2.Lerp(start, end, Ease.OutQuad(t)));
```

| Call | What it does |
| --- | --- |
| `unit.Position`, `player.Start` | Read a place as a `Vector2`. |
| `unit.PlaceAt(place)` | Moves the unit at once with no pathing and keeps its order. Suits a push or a dash. |
| `unit.Teleport(place)` | Moves the unit at once through the game's pathing and ends its order. |
| `unit.OrderAt(Orders.Move, place)` | Orders the unit to walk there. |
| `item.PlaceAt(place)` | Moves an item to a pathable spot. |
| `unit.DistanceTo(other)`, `unit.AngleToPoint(other)` | Measure to a unit, item, destructable, or point. |
| `unit.FaceToward(point)`, `unit.FaceNow(point)` | Turn over time, or at once. |
| `Unit.Create<T>(owner, place, scope)` | Create a unit at a `Vector2`. |

`Vector2` also has `Length`, `Normalized`, `DirectionTo`, `Rotated`, `Dot`, `Cross`, `MoveToward`, `LimitLength`, `Project`, `Reflect`, `Bounce`, and `Slide`. `Vector2.FromAngle(degrees, length)` makes one from an angle.

## Numbers, angles, and easing

`Ease` is in the package.

| Type | Members |
| --- | --- |
| `Maths` | `Lerp`, `InverseLerp`, `Remap`, `Clamp`, `Clamp01`, `Wrap`, `MoveToward`, `Near`, `Sqrt`, `Sign`, `Distance`, `DistanceSquared`, `AngleToPoint`, `Polar` |
| `Angles` | `Normalize`, `Difference`, `Lerp`, `MoveToward`, `Sin`, `Cos`, `ToRadians`, `ToDegrees` |
| `Ease` | `Linear`, `SmoothStep`, and the `In`, `Out`, and `InOut` forms of `Quad`, `Cubic`, `Sine`, `Back`, and `Bounce` |

A vector is a table in the game's Lua. In code that runs every tick for many objects, use the float forms in `Maths`, which make none.

```csharp
Maths.Polar(unit.X, unit.Y, unit.Facing, 200f, out var aheadX, out var aheadY);
float distance = Maths.Distance(unit.X, unit.Y, aheadX, aheadY);
```

## Shapes

Make a `Bounds` with `FromCorners`, `FromSize`, or `FromCenter`, from vectors or from four numbers. `Game.WorldBounds` is the whole map. Its edges count as inside. A region placed in World Editor converts to a `Bounds`, so you can pass `Placed.Regions.Spawn_Left` where one is expected.

A `Polygon`, from the package, takes its corners in order and gives `Contains`, `Area`, `Center`, and `Bounds`.

```csharp
var room = Bounds.FromCenter(new Vector2(0f, 0f), new Vector2(1024f, 768f));
var ramp = new Polygon(new Vector2(0f, 0f), new Vector2(256f, 0f), new Vector2(128f, 256f));

if (room.Contains(unit.Position) && !ramp.Contains(unit.X, unit.Y))
{
    Game.Print("In the room, off the ramp.");
}
```

## Raycasts

Raycasts are in the package. `Raycast.Circle`, `Raycast.Segment`, `Raycast.Bounds`, and `Raycast.Polygon` find the first hit on the way from one point to another. The `RayHit` gives the `Point`, the surface `Normal`, and the `Fraction` of the way travelled. Pass the normal to `Bounce` or `Slide`.

```csharp
var from = unit.Position;
var to = from.Offset(unit.Facing, 600f);
var pillar = Bounds.FromSize(new Vector2(512f, 0f), new Vector2(128f, 128f));

if (Raycast.Bounds(from, to, pillar, out var hit))
{
    var away = (to - from).Bounce(hit.Normal);
    Game.Print("Hit at " + hit.Point.X + ", leaving at " + away.Angle + " degrees");
}
```

These casts use the shapes you give them. Build solid things from a `Polygon` or `Bounds`, since a `Segment` has no inside. To find units along a line, use [`Find.AlongLine`](/moonwell/interactions/#finding-things). To cast against the ground, use [`Terrain.Raycast`](/moonwell/terrain/#read-the-ground).

## Routes and ballistics

A `Route` is a line of points for units to walk. `Route.Through(spawn, bend, gate)` makes one from places of your own, and [Pathing](/moonwell/pathing/) finds one that goes round what is in the way. It has `Points` and `Length`.

`Ballistics.Velocity(from, to, speed, high, gravity, out velocity)` finds the velocity that lands a shot on a point. See [Missiles and physics](/moonwell/physics/#walls-and-ballistics).

## Numbers in the game

Warcraft III's floats differ from .NET's, so these mistakes pass a .NET test and fail in the game.

- Round before you cast. `(int)(count * 0.7f)` can land one too low. Write `(int)MathF.Round(count * 0.7f)`.
- Count loops in an `int` and work out the float from it. A loop that adds `0.1f` can run once more than you expect.
- Compare floats with `Maths.Near(a, b)`. Pass a tolerance when you compare short distances far from the map's center.
- Check for 0 before you divide. The game gives a number for a division by 0.
