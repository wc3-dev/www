---
title: Pathing
description: Ask where a unit fits, find the nearest free spot, find routes by size, check building places, and plan mazes with Moonwell.Pathing.
---

## Add the package

```xml
<PackageReference Include="Moonwell.Pathing" Version="0.70.1" />
```

The types are in the `Moonwell` namespace. The package brings `Moonwell.Terrain`, `Moonwell.Maths`, and `Moonwell.Objects` with it.

```csharp
if (!caster.CanStand(x, y)) { var landing = caster.NearestSpot(x, y); }
var spots = Paths.Spots(31f, x, y, 5);                // five free spots, nearest first, not overlapping
var route = caster.FindPath(x, y);                    // route.Points, route.Length, route.Reaches
var lane = Paths.FindPathFor(typeId, 0f, 0f, x, y);   // the route a unit of a type would get, with no unit made
if (caster.CanReach(x, y)) { /* it can walk there and stand */ }
Paths.Wall(0f, 0f, 500f, 0f, cast);                   // walkers and ships cannot cross it while the scope holds it
if (Paths.CanBuild<Human.Units.Farm>(x, y, player)) { /* the game would take a Farm there */ }
var sites = Paths.BuildSpots<Human.Units.Barracks>(x, y, 3, player); // three places, nearest first
var stands = Paths.BuildPlace<Human.Units.Farm>(x, y);               // where a Farm asked at (x, y) stands
```

A unit takes a square of the game's 32 cells by its collision size: below 16 one cell, 16 to 31 two, 32 to 47 three, and 48 and up four. A gap of 64 lets sizes up to 31 through, and a gap of 128 lets every size through.

## Where a unit fits

| Call | What it does |
| --- | --- |
| `unit.CanStand(x, y)` | Whether the unit fits at the place. It sees terrain, trees, buildings, and the units standing there. The unit itself is left out. |
| `unit.NearestSpot(x, y)` | The nearest place the unit fits. |
| `Paths.Spots(size, x, y, count)` | Free spots for a group, nearest first, not overlapping. |

These ask the game: a hidden helper of the unit's square is put there, about 10 microseconds a try. They change game state, so they are not for `Local.For`.

## Routes

`FindPath` and `CanReach` are Moonwell's own search on the same cells. They see terrain, destructables, buildings, and pathing set by code, never units.

- A target that cannot be reached gives the route to the reachable spot nearest it, with `Reaches` false. A route to a hall ends beside it.
- A route never squeezes between two blocked cells that touch only at a corner, as the game's walkers do not.
- A test on .NET gets the same route as the game, because the search decides by whole numbers only.
- `Paths.FindPathFor(typeId, places)` gives one route from the first place through each of the others in order, such as a lane that turns at chosen corners. `Reaches` is true only when every place after the first is reached. Fewer than two places throw an `ArgumentException`.
- `Paths.FindPathFor(typeId, ...)`, `Paths.CollisionOf(typeId)`, and `Paths.MovementOf(typeId)` read a unit type's collision size and movement from the map's object data, so no unit has to be made to ask.
- `Paths.Wall` takes walking and floating from the cells along a line, one cell thick. Fliers cross it. It ends with its scope.
- Ships take `Movement.Float`, amphibious units `Movement.Amphibious`, and fliers `Movement.Fly`, which is a straight line. Foot, horse, and hover units are all `Movement.Ground`.
- `Paths.FreeLength(x, y, facing, width, maxLength)` is how far a straight line is free for something that wide, such as a charge. A tree, a building, a wall, deep water, and the edge of the playable area end it. Units do not.
- A path search keeps what the game said of each cell. After you change destructables or buildings with natives, call `Paths.Refresh(area)`.

A `LaneWalker`, a `MarchWalker`, or `squad.March` (see [AI](/moonwell/ai/)) takes up a route at the end of the stretch nearest it. A lane whose walkers must pass each corner needs a route for each stretch.

## Building places

`Paths.CanBuild<T>(x, y)` answers as the game's placement answers a worker's build order. The building takes every cell of its pathing texture, so two Town Halls stand 512 apart, not touching. Every cell must be in the playable area, on ground its object data allows, and clear of other buildings, trees, and destructables. A building that takes gold in stands 768 or more from every gold mine. The place is first moved onto the building's grid, which `BuildPlace` gives.

Units count only when you give a player: then every ground unit on the building's cells refuses it, except that player's own unpaused units, which the game pushes aside. Fliers and hidden units never count.

`Paths.BuildSpots<T>(x, y, count)` is to buildings what `Spots` is to units: up to `count` places nearest the point, each one `CanBuild` takes, none on another's cells, out to 1,024 each way. One `CanBuild` takes 35 microseconds for a Farm and 0.3 milliseconds for a Town Hall.

These calls do not ask about the player's gold, tech, or whether a worker can reach the place. While a worker walks to lay a building down, `unit.CurrentOrder` is the building's four-character id, such as `"hhou"` for a Farm.

## Grids and flow fields for mazing

A tower defense map lets players build towers that bend the creeps' way, and refuses a tower that closes it. `Grid2D` is a grid of open and blocked cells. `FlowField` is the shortest way from every cell to a goal, through waypoints if the map has them.

```csharp
// Once, at the start: the grid from the game's pathing over the lane's area, 64 wide cells.
grid = Grid2D.FromPathing(Bounds.FromCorners(new Vector2(-2048f, -2048f), new Vector2(2048f, 2048f)));
waypoints = new[] { grid.IndexAt(-1800f, 1800f), grid.IndexAt(1800f, 1800f), grid.IndexAt(1800f, -1800f) };
field = FlowField.Through(grid, waypoints); // leg 0 to waypoint 1, leg 1 to waypoint 2, leg 2 to the goal
spawn = grid.IndexAt(-1800f, -1800f);

// A creep keeps its own leg. Every half second it is ordered a little way along the field.
var cell = grid.IndexAt(creep.X, creep.Y);
leg = field.Advance(cell, leg);
var way = field.Direction(creep.X, creep.Y, leg); // a vector of length 1, zero in the goal
if (way.X != 0f || way.Y != 0f) { creep.OrderAt(Orders.Move, creep.X + way.X * 128f, creep.Y + way.Y * 128f); }

// A building: refuse it when it would leave the spawn no path, else block its cells and make the field again.
var footprint = Bounds.FromCenter(new Vector2(x, y), new Vector2(128f, 128f));
if (field.WouldBlock(footprint, spawn))
{
    player.Print("That would close the maze.");
}
else
{
    grid.Block(footprint);
    field = FlowField.Through(grid, waypoints); // the old field says IsStale
}
```

- `Grid2D.Empty(bounds, cellSize)` is open ground. `Grid2D.FromPathing(bounds, cellSize, movement)` reads the game's pathing as `Paths.FindPath` sees it. A grid cell is blocked when any of the game's 32 cells in it is. It asks the game about every 32 cell once, so make it once and keep it.
- A cell is a column and a row from the lower left, or an index, `row * Width + col`. Outside the grid every cell is blocked. `Block` and `Open` take a cell, a rectangle of cells, or a `Bounds`.
- The default cell size is 64, so one cell is one tower step and one unit width. Use 128 for a big map where every lane is wider, which builds four times faster.
- The field is 8 ways. A straight step costs 70 and a diagonal one 99. A diagonal step needs both cells beside it open, so creeps do not squeeze between two towers that touch at a corner.
- `FlowField.To(grid, col, row)` is one goal. `To(grid, goalCells)` is several, each cell leading to the nearest. `Through(grid, waypointCells)` is one leg for each waypoint, the last the goal.
- `Reaches(from)` is true when a way leads from the cell through every leg. `Distance(cell, leg)` is the length, -1 where no way leads.
- A field is a picture of the grid when it was made. After `Block` or `Open`, make the field again. For many buildings at once, change the grid first and make one field.
- `WouldBlock` follows the field's own way from the cell. When the footprint is not on it, the answer costs a step for each cell of the way and no search.

In the game, on an open 64 by 64 grid, `FromPathing` took 123 ms, `To` 49 ms, and `Through` with three waypoints 153 ms. `WouldBlock` took 0.03 ms off the way and 15 ms on it. Build the field when a building is placed, not each frame.

## Things to know

- `FindPath`, `CanStand`, and `NearestSpot` throw for a unit whose type has no pathing row in a test. A built map has a row for each of its unit types.
- `CanStand`, `NearestSpot`, `Spots`, `CanBuild`, and `BuildSpots` move a hidden helper, so they change game state and are not for `Local.For`. `Refresh` and `Wall` change what every machine shares, and are not for it either. `BuildPlace`, `CollisionOf`, and `MovementOf` only read a table.
