---
title: Terrain
description: Read the ground's height, slope, and pathing, cast rays against it, and raise, block, paint, and blight it with Moonwell.Terrain.
---

## Add the package

```xml
<PackageReference Include="Moonwell.Terrain" Version="0.70.1" />
```

The types are in the `Moonwell` namespace. A map that does not reference the package carries none of its code and no grid.

## Read the ground

```csharp
var z = Terrain.Height(target.X, target.Y); // or Terrain.Height(target.Position)
if (Terrain.Raycast(from, to, out var hit)) { /* the missile meets the ground at hit.Point */ }
```

| Call | Gives |
| --- | --- |
| `Terrain.Height(x, y)` | The ground's height. The build writes the height grid from the map's terrain file, so it is the same on every machine. |
| `Terrain.Normal(x, y)`, `Terrain.Slope(x, y)` | The ground's normal and its slope. |
| `Terrain.Raycast(from, to, out hit)` | The first point where a ray meets the ground. A ridge narrower than 32 can be stepped over. |
| `Terrain.IsWalkable`, `IsFlyable`, `IsBuildable`, `IsWater` | Terrain only, as the game's own. |
| `Terrain.IsWalkableNow(x, y)` | Asks the game at once. It keeps nothing and costs one native call. |
| `Terrain.IsCliff(x, y)`, `Terrain.CliffLevel(x, y)` | Whether a tile is a cliff, and the cliff level of the corner nearest a point, as World Editor saved it. |
| `Terrain.Playable` | The map's playable area. |
| `Terrain.IsFree(x, y, out nearest)` | Whether a place is free, trees and buildings included, and the nearest place that is. Not for `Local.For`. |
| `Terrain.LocalHeight(x, y)` | The live height, which sees deformations and bridges. Inside `Local.For` only. |
| `Terrain.StartingPathing` | What the map's pathing file allowed before the game started. The map class sets `KeepPathing = true;` for the build to keep the file's cells, which cost script length. |
| `Terrain.Tile(x, y)` | The tile painted at a point. |
| `Terrain.Refresh(area)` | Tells Moonwell to read the pathing again after you changed it with natives. |

Each query of a point takes `(x, y)` or a `Vector2`. A vector is a table in the game's Lua, so code that runs every tick on many points passes the floats. A `Height` read costs about 9 microseconds in the game, so read it sparingly in code that runs every tick on many objects.

A height blends the four corners of each 128 tile, as the game does. It is the game's at the corners and close over smooth ground. Within 128 of a cliff or ramp it is rough, up to 96 off, and it can miss at the water's edge. Water reads its surface where that is above the ground. `Height` does not see deformations or bridges. On a bridge, it reads the water or ground beneath.

`Terrain.Raycast` casts only the part of a ray over the map. Past the map's edge it meets nothing.

## Change the ground

Every change is held in a scope and taken back when it, or the scope, ends. `Game.Instance` keeps it for the game. Each call returns a `TerrainChange` to `End()` early.

```csharp
Terrain.Raise(x, y, 300f, 200f, Game.Instance);                  // a hill; Lower digs
Terrain.Block(x, y, 128f, Pathing.Walk | Pathing.Build, cast);   // Allow gives pathing
Terrain.SetTile(x, y, Tile.LordaeronSummerGrass, 256f, cast);    // or a Bounds
Terrain.Blight(x, y, 400f, Game.Instance);                       // Cleanse takes it off
Terrain.WaterTint(new Color(120, 255, 120), poison);
Terrain.Ripple(x, y, 400f, 30f, 2f);                             // Wave and Shake too: look only
```

- Where changes of a kind overlap, the newest held wins, and ending one shows what is under it. Raises add up, as the game's craters do.
- `Height`, `Normal`, `Raycast`, and physics follow a raise on every machine. Ripples, waves, and shakes are only for the look.
- A raise moves each corner it reaches by its amount rounded to the nearest quarter. It costs one of the game's craters for each corner, and as many again to take back. The game makes about 5,000 craters a second, so Moonwell asks for at most that many. A raise of more corners is made over the next moments, in order. `Height` has the raise at once. `Terrain.CratersWaiting` reads how many are still waiting.
- A raise can take a grid of corners: `Terrain.Raise(x, y, columns, amounts, scope)` moves each corner by its own amount, row by row from the bottom left. `SetTile` and `Block` take a grid too.
- `Block` and `Allow` change pathing per 32 cell, and the reads see them at once. They take the cells whose centre is in the rect or circle, so put each edge of a wall on a multiple of 32.
- Blight and cleanse work on the game's 128 tiles, so even a rect of 32 changes one tile. The game cannot take off the blight of a building, and a development build reports a `Cleanse` whose centre stays blighted.
- A tile is painted per 128 corner. The game draws only the map's own tiles, so list the ones your code paints in the map class: `Tiles.Add(Tile.LordaeronWinterSnow, Tile.BarrensDesert);`. The game draws up to 64 tiles. A tile that needs Reforged graphics keeps the map from starting in classic graphics, so the build fails on one in a map that supports classic.
- The water cannot be made, moved, or raised while the game runs. `WaterTint` multiplies its colour, and white leaves it.
- `scope.Spread(radius, speed, (r, inner) => ...)` grows a change from nothing to a radius. `scope.Trail(unit, seconds, (x, y, inner) => ...)` lays one behind a moving unit, each piece ending after its seconds. Both are in core and work with anything held by a scope.

A save does not keep raised ground. At a load, Moonwell reads the ground at the corners its raises hold and makes them again, at the game's pace, so a player sees raised ground flat for a moment after a load. A whole generated 480 map takes about 44 seconds. `Height` is right at once. Tiles are painted again at a load before `OnGameLoaded`.

### Painting tiles with no scope

The core reads and paints tiles with no package and no scope. `GroundTiles.At(x, y)` and `GroundTiles.VariationAt(x, y)` read the corner nearest a point. `GroundTiles.Paint(x, y, tile, variation: -1, area: 1, shape: TileShape.Square)` paints it for good. `area` 1 paints one corner, and area n the corners within n - 1 corners of it, as a circle or a square. That paint ends with no scope and is not painted again after a load. For ground that comes back, use `Terrain.SetTile`.

`Terrain.ReplaceTile(from, to, scope)`, in the package, makes every corner of the map that holds one tile hold another. Give a `Bounds` before the scope to change only that part. It does 1,500 corners every 1/32 second, so a 480 map takes about 5 seconds. It returns a `TileRetile` with `Progress`, `IsDone`, `Examined`, and `Painted`.

## Things to know

- `IsWalkable` and the other reads are terrain only. The game's own walkable read does not see a building's footprint. `IsFree` sees trees and buildings too, but it places a hidden item, so it changes game state and is not for `Local.For`. To ask where one unit fits, see [Pathing](/moonwell/pathing/).
- Pathing is read from the game a block of 16 by 16 cells of 32 at a time, the first time a cell in it is asked for, and kept.
- Under a bridge made at runtime, or in a map whose pathing file a tool wrote, `IsWalkable` reads the water or ground beneath.
- Near blight, `Tile` can read another tile than the one painted, so do not rely on it there.
- In a test, the ground is flat at 0 unless the map references the package and has been built. See [Simulated tests](/moonwell/simulation/).
