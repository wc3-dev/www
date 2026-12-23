---
title: Procedural maps
description: Make hills, tiles, blocked ground, trees, camps, and roads from a seed while the game runs with Moonwell.Procgen.
---

## Add the package

```xml
<PackageReference Include="Moonwell.Procgen" Version="0.70.0" />
```

Its types are in the `Moonwell.Procgen` namespace. It brings `Moonwell.Terrain` and `Moonwell.Maths` with it. The package makes ground from a seed while the game runs: hills, the tiles on them, where units cannot walk, and trees.

## Make ground from a seed

A `TerrainGenerator` holds rules. Later rules paint over earlier ones.

```csharp
using Moonwell.Procgen;

var hills = new TerrainGenerator(Game.Random.Int(0, 1000000)) { Highest = 400f, FeatureSize = 2048f };
hills.Paint(Tile.LordaeronSummerGrass);
hills.Paint(Tile.LordaeronSummerDirt, fromHeight: 0.5f, cover: 0.6f);   // patches on the upper half
hills.Paint(Tile.LordaeronSummerRock, fromSlope: 25f);
hills.Block(Pathing.Walk | Pathing.Build, fromSlope: 35f);
hills.Level(spawn.X, spawn.Y, 512f);                                    // a level place, never blocked
hills.Plan(Terrain.Playable).Apply(Game.Instance);
```

| Call | What it does |
| --- | --- |
| `Paint(tile, fromHeight, toHeight, fromSlope, toSlope, cover)` | Paints a tile where the ground fits. A rule's heights are a share of the range (0 lowest, 1 highest) and its slopes are degrees. |
| `Block(pathing, ...)` | Blocks pathing where the ground fits. A height changes no pathing by itself. |
| `Level(x, y, radius)` | A level place, never raised or blocked, with no trees. |
| `Plan(area)` | Works the ground out as a `TerrainPlan` with a height, a tile, and blocked pathing for each 128 corner. A map may change it (`plan.Heights[column, row]`, `plan.Tiles`, `plan.Blocked`) before `Apply`. |
| `Apply(scope)` | Makes the plan as terrain changes held in the scope. Ending the scope takes the ground back. |
| `Make(area, scope)` | Makes the same ground in steps over frames, for an area that would freeze the game in one go. |

The same seed, settings, and area give the same ground on every machine and in every game. A seed from `Game.Random` gives new ground each game, and a fixed number gives the same ground each time. The ground comes from where each corner is in the world, so a world planned in pieces with `EdgeFade = 0` has the same heights, tiles, and blocked corners where the pieces meet.

Heights stay between `Lowest` and `Highest` (150 below to 150 above unless set), measured from the ground as it was. `EdgeFade` (512 unless set) brings the heights back to the ground at the area's edge, so an area inside a hand-made map has no seam.

The game makes no cliffs, ramps, or water while it runs, so the ground is slopes. Tiles come from the map's own list, so declare the ones `Paint` uses in the map class's `Tiles`.

### Make it over frames

`Make` gives a `TerrainMaking` to draw a loading bar from. The bar is yours.

```csharp
var making = hills.Make(Terrain.Playable, Game.Instance);
Every(0.1f, () =>
{
    bar.Value = making.Progress; // 0 to 1
    label.Text = making.Step;    // "Roads", "Heights", "Tiles", "Blocked", "Trees", "Places"
});
making.Done += () => Game.Print("Done");
```

`Progress` never goes back and is 1 only once the ground is made. `Done` runs once, then. Each step does a fixed amount of work counted in corners, never timed, so every machine makes the same corners at the same moment. `msPerStep` (4 unless set) is how much: more finishes sooner and costs smooth frames. Ending the scope stops it and takes back what was made so far.

The game takes about 5,000 corner craters a second. A whole 480 by 480 map of snowy forest with a road (219,961 corners) was made in about 60 seconds of game time. A map that is flat everywhere, where every biome has `Lowest` and `Highest` at 0, skips the heights and is quicker.

## Trees

Trees are real destructables. They block, peasants cut them for lumber, they die, and `Regrow` brings them back. Three rules stand them, each limited by height, slope, and tile as `Paint` is.

```csharp
var tree = ObjectTypes.FourCC("LTlt"); // Summer Tree Wall
hills.Forest(tree, cover: 0.4f, density: 0.8f, toSlope: 30f);          // patches about 1024 across
hills.Wall(tree, spacing: 2048f, width: 2f, gaps: 0.15f);              // winding walls, with openings
hills.Scatter(tree, chance: 0.02f, onTile: Tile.LordaeronSummerGrass); // single trees
```

- `Forest`'s `density` is the share of a patch's corners with a tree. `Wall` stands lines through the world about `spacing` apart and `width` trees thick, with `gaps` as the share of their length left open. `Scatter`'s `chance` is the share of corners that get one.
- `.Looks(jitter: 40f, randomFacing: true, scaleFrom: 0.8f, scaleTo: 1.2f)` after a tree rule stands its trees off the grid, turned and scaled. The game moves a tree with a pathing texture to its grid of 64, so for those a jitter moves about half of them by 64.
- `.AlongEdge(0f, 512f)` after a rule keeps it to a band along the edge of the area.
- A corner has one tree at most, and a later tree rule takes a corner from an earlier one. `onTile` is a tile this generator paints there, so put the `Paint` rules first. Trees keep off `Level` places.
- `Apply` and `Make` stand trees after the ground, at its height. For your own trees, use `Destructable.Create(type, x, y, Terrain.Height(x, y), scope)`, because a destructable made without a height is drawn at the ground as it was, sunk into a hill.
- Ending the scope removes every tree, cut and dead ones too. A game that makes and takes back forests again and again grows, by about 20 MB for each 10,000 trees.

## Biomes

A `Biome` gives a part of the world its own hill shape, tiles, trees, and blocking. It takes the generator's settings (`Lowest`, `Highest`, `FeatureSize`, `Layers`, `Roughness`) and rule calls. The generator's own are the ground outside every biome.

```csharp
var snow = new Biome { Lowest = -50f, Highest = 300f };
snow.Paint(Tile.LordaeronWinterSnow);
snow.Paint(Tile.LordaeronWinterRock, fromSlope: 22f);
snow.Forest(ObjectTypes.FourCC("WTst"), cover: 0.5f);

hills.Use(snow, north);                                      // one kind of land in an area
hills.Mix(south, 4096f, new Grassland(), new RockyHills());  // several, in patches about 4096 across
```

Borders blend over `BiomeBlend` (512 unless set). The heights blend smoothly, and each corner takes its tiles, trees, and blocking from one biome, so the border is ragged. 0 gives sharp borders.

The presets `Grassland`, `RockyHills`, `SnowyForest`, and `Desert` are biomes to start from. Each names its rules, and a map changes them one by one:

```csharp
var cold = new SnowyForest();
cold.Highest = 250f;                                       // the hill shape
cold.Trees.Density = 0.4f;                                 // a rule's setting
cold.Trees.Type = ObjectTypes.FourCC("NTtw");
cold.Remove(cold.Rock);                                    // drop a rule
cold.Scatter(ObjectTypes.FourCC("NTtw"), chance: 0.02f);   // add one
hills.Use(cold, north);
```

A preset's tiles go in the map's tile list: `Tiles.AddRange(new SnowyForest().Tiles);` in the map class.

## Places and roads

Places are level ground for bases, camps, shops, and exits. A place is level at the ground as it was, never raised, never blocked, and has no trees.

```csharp
var home = hills.Level(spawn.X, spawn.Y, 768f);
var colony = hills.Level(Bounds.FromCenter(spawn, new Vector2(4096f, 4096f))); // a clearing 32 by 32 tiles
var camps = hills.Places("Camp", Terrain.Playable, 20, radius: 320f, spacing: 1500f, from: home, difficulties: 3);
camps.Add(1, ObjectTypes.FourCC("nkob"), ObjectTypes.FourCC("nkob")); // a group for difficulty 1
camps.Add(3, ObjectTypes.FourCC("nrdk"));
var shops = hills.Places("Shop", Terrain.Playable, 2, radius: 384f, owner: Player.NeutralPassive);
shops.Add(1, ObjectTypes.FourCC("ngme")); // a building goes in the middle
var gate = hills.Exit("North gate", Terrain.Playable, Side.Top);
```

- `Places` picks up to the count, each at least `spacing` from every other. With `from`, the nearest share are difficulty 1 and the farthest `difficulties`. Without it, all are 1. The same seed and calls pick the same spots.
- `Add(difficulty, types...)` adds a group. Each place takes one group of its difficulty, picked from the seed. When the plan is made, the first type stands at the centre and the rest in a ring round it facing in, owned by Neutral Hostile unless `owner:` says. `place.Units` lists them.
- `Exit` puts a place on one side of an area, where it joins the next. The map puts what leads on there, such as a gate.
- A place reads `Name`, `X`, `Y`, `Radius`, `Width`, `Height`, `IsRectangle`, `Difficulty`, and `Units`.

Roads join places with path data a map can send units along.

```csharp
hills.RoadTile = Tile.LordaeronSummerRoughDirt;
var top = hills.Road(home, gate, through: new Vector2(-6000f, 6000f)); // a lane between two places
var middle = hills.Road(home, gate, width: 384f);
hills.Join(); // roads until every place is reached
```

A road runs from one place's centre to the other's, through the points given, bent a little from the seed. The ground along it is cut and filled to an easy slope, about 8 degrees, and painted with `RoadTile`. `Width` is 256 unless set. `Join` adds roads 256 wide, the shortest gaps first, until every place reaches every other.

A road is path data with `Points`, `Length`, and `Width`. `road.Toward(place)` gives it as a `Route`, the type `FindPath` gives. `hills.Route(a, b)` gives the shortest way over the roads. A road sees only the generator's ground, not your own cliffs, water, or buildings. Use `unit.CanReach` from [Pathing](/moonwell/pathing/) to check the live ground.

`plan.Reaches(from, to, width)` tells before `Apply` whether the plan's own trees and blocked corners leave a way that wide.

```csharp
var plan = hills.Plan(area);
if (!plan.Reaches(new Vector2(home.X, home.Y), new Vector2(far.X, far.Y), 256f))
{
    hills.Road(home, far, 300f);
    plan = hills.Plan(area);
}
```

## Things to know

- The minimap keeps the ground World Editor saved, so it still shows the old tiles and no trees.
