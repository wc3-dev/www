---
title: Code at build time
description: Write C# that reads the map's files while the map builds, hands results to the game by name, or stops the build, with Moonwell.BuildTime.
---

## What build code is

C# files in the project's `buildtime` folder are build code. `moonwell build` compiles and runs them on .NET before it compiles the game code. Build code reads the map's files, works something out, and hands the result to the game by name, or stops the build. None of it reaches the game.

A step is a class that inherits `BuildStep`. Every step runs once a build, in the order of their names. The map's own `.csproj` does not reference `Moonwell.BuildTime`. Only a test project for build code does, as below.

```csharp
// buildtime/CreepPath.cs
using System.Collections.Generic;
using System.Linq;
using Moonwell.BuildTime;
using War3Net.Common.Extensions;

public sealed class CreepPath : BuildStep
{
    public override void Run()
    {
        // The build fails unless the creeps can walk from the spawn to the goal.
        var spawn = Map.Region("Spawn");
        var goal = Map.Region("Goal");
        var reached = Map.Cells.Where(cell => cell.CanWalk).FloodFrom(spawn.CenterX, spawn.CenterY);
        if (!reached.Contains(goal.CenterX, goal.CenterY))
        {
            Fail("the creeps cannot walk from Spawn to Goal");
        }

        // The game gets the trees in each region, by the region's name.
        var tree = "LTlt".FromRawcode();
        var trees = new Dictionary<string, object>();
        foreach (var region in Map.Regions.Regions)
        {
            var cells = Map.Cells.In(region);
            trees[region.Name] = new { Count = Map.Doodads.Doodads.Count(doodad => doodad.TypeId == tree && cells.Contains(doodad.Position.X, doodad.Position.Y)) };
        }

        Give("Trees", trees);
    }
}
```

```csharp
var wood = Data.Trees.Goal.Count; // in game code, or in an object's constructor
```

| In a step | What it does |
| --- | --- |
| `Map` | Reads the map's files. |
| `Give("Trees", value)` | Hands a value to the game. The build writes it into `Data`, as it does a file in `data`, so it is `Data.Trees`. See [Data files and JSON](/moonwell/data-files/). |
| `Warn(text)` | Prints a warning. The build goes on. |
| `Fail(text)` | Stops the build with that line. Write it about the map: "region Harbor has no buildable ground". |
| `Reads("Chapters/**/*.cs")` | Says the step also reads these files, from the project's folder, so the build runs it again when one changes. `*`, `?`, and `**` match any folders. |
| `Report("trees.txt", text)` | Writes a file for you to read into `build\reports\`, a text or a `Picture`. Nothing of it reaches the map. |

Build code changes nothing in `map.w3x/` or in the built map. To set an object's field from what it works out, give the value and read it from `Data` in the object's constructor.

## The map's files

`Map` hands out each file as the War3Net library parsed it, read the first time it is asked for.

| Member | The file |
| --- | --- |
| `Map.Info` | `war3map.w3i`: the map's name, players, size, and playable area. |
| `Map.Environment` | `war3map.w3e`: each corner's height, cliff level, water, and tile. |
| `Map.PathingMap` | `war3map.wpm`: a byte for each 32 by 32 cell, row by row from the bottom left. |
| `Map.Regions`, `Map.Region("Spawn")` | `war3map.w3r`: every region, or the one of a name. |
| `Map.Cameras`, `Map.Sounds` | `war3map.w3c` and `war3map.w3s`. |
| `Map.Doodads` | `war3map.doo`: placed doodads and destructables, trees among them. |
| `Map.Units` | `war3mapUnits.doo`: placed units, buildings, and items, and the start locations. |
| `Map.ImportedFiles`, `Map.TriggerStrings` | `war3map.imp` and `war3map.wts`. |
| `Map.Bytes(name)`, `Map.Has(name)`, `Map.Files` | Any file by its name, as its bytes. |
| `Map.HeightAt(x, y)` | The ground's height at a point, as `Terrain.Height` gives it in the game, with cliffs, ramps, and the water's surface counted. |
| `Map.CellsWithTrees` | The cells below with the placed standard trees' cells closed. |
| `Map.Settings` | What the map's `Map` class sets, in a `BuildCheck` only: `Name`, `Author`, `Description`, `RecommendedPlayers`, `CameraBounds`, and `Tiles`. |

- The files are read as World Editor saved them. What the map's `Map` class sets is not in them, because a step runs before the game's code is compiled.
- A file in `assets/` stands in for the map's file of that name, as it does in the built map.
- A map with no regions, cameras, sounds, doodads, or placed units gives an empty list, not null. The build stops when the map has no info, ground, or pathing file.
- `Map.Region` with a name the map does not have stops the build and lists the regions it has.
- An id such as a tree's `LTlt` is a number in these files: `"LTlt".FromRawcode()`, with `using War3Net.Common.Extensions;`.

## Cells

`Map.Cells` is every pathing cell of the map, found by world coordinates. Each call gives a new set.

| Call | What it gives |
| --- | --- |
| `cells.In(region)`, `cells.In(left, bottom, right, top)` | The cells whose centres are inside. |
| `cells.Where(cell => cell.CanBuild)` | The cells that pass a test: `CanWalk`, `CanBuild`, `CanFly`, `IsWater`, `IsBlighted`. A cell also has `X`, `Y`, `Column`, `Row`, and `Flags`. |
| `cells.Count`, `cells.IsEmpty`, `cells.Contains(x, y)` | How many, and whether a point's cell is one. |
| `a.And(b)`, `a.Or(b)`, `a.Except(b)` | The cells in both, in either, and in the first only. |
| `cells.FloodFrom(x, y)` | The cells joined to a point, stepping left, right, up, and down inside the set. |
| `cells.FloodFrom(start)` | The cells joined to any cell of another set. |
| `Cells.Empty` | A set of no cells, to add pieces to with `Or`. |
| `water.Distances()` | How far every cell of the map is from the set: `toWater.At(x, y)`. |
| `cells.DistanceTo(water)` | The shortest straight line between two sets, centre to centre. |
| `cells.ForUnit(collision)` | The cells a ground unit of that collision size can stand on: those whose square of cells is wholly in the set. |
| `cells.WalkingFrom(x, y)` | How far it is to walk from a point to each cell of the set, a corner cut only where both cells beside it are free: `.At(goalX, goalY)`. It is infinite when not joined. |
| `cells.LargestRectangle()` | The largest rectangle of cells that fits in the set: `Columns`, `Rows`, and its sides in world coordinates. |

- A cell is 32 by 32, so a 128 tile is 16 cells across and a building's footprint of 4 by 4 is 128 across.
- The pathing file holds the ground, cliffs, water, doodads, and bridges. Trees and other destructables, and placed units and buildings, are not in it: the game adds them while it runs. Take them from `Map.Doodads` and `Map.Units`, or take `Map.CellsWithTrees`. A tree of a type of the map's own is not closed, and nor is a barrel, a gate, or any other destructable.
- A unit does not walk where its collision does not fit. `ground.ForUnit(31)` keeps the cells a footman fits in, and `ground.ForUnit(48).FloodFrom(x, y)` is where an abomination can go from a point.
- `WalkingFrom(x, y)` is a length along cells, not the game's own path.
- `new Picture(Map).Fill(water, Color.Blue)` draws sets of cells, a pixel a cell, for `Report("water.png", picture)`. `Outline(cells, Color.White)` draws a line round a set. A picture is at most 4096 pixels a side.

## Checks

A step runs before the game's code is compiled, so it cannot read what the map's `Map` class sets. A class that derives from `BuildCheck` runs once the code has compiled, after the steps, and reads it from `Map.Settings`. It can `Warn`, `Fail`, `Report`, and `Reads`, but not `Give`, because the game is built by then. A step that reads `Map.Settings` stops the build and says to derive from `BuildCheck`.

```csharp
public sealed class BoardsFit : BuildCheck
{
    public override void Run()
    {
        var area = Map.Settings.CameraBounds ?? throw new BuildFailure("the map class sets no CameraBounds");
        var board = Map.Region("Board");
        if (board.Left < area.Left || board.Right > area.Right) Fail("the Board is outside CameraBounds");
    }
}
```

## What can be given

A value is anything `System.Text.Json` writes: an anonymous object, a record, a list, a dictionary by name, a number, a text.

- An object's properties and a dictionary's keys become members, so a name can come from the map: a wrong region name in the game code is then a compile error. Names are made as a data file's are, so `Old Town` is `OldTown`.
- A number keeps its type. An `int` is whole, and a `float` is a `float` even when its value is whole.
- Give each name once. A give and a file in `data` that make the same name stop the build.
- Give what the game needs, not a grid of every cell: what is given goes into the map's script.

## Build code and game code are kept apart

Build code uses .NET in full, `Moonwell.BuildTime`, and War3Net. It cannot name the game's classes, such as `Unit`, `Terrain`, your own, `Placed`, and `Data`, which are not compiled yet when it runs. Game code cannot name build code. Either is error MW0058 and stops the build. The rules about the game and its Lua do not apply in `buildtime`: a `Random`, the clock, and files are fine there. Reload the project in the editor after making the folder, so that it knows `BuildStep`.

The build runs the steps when a file under `buildtime`, `map`, `assets`, or `data` has changed since the last run, and otherwise keeps the last run's results and prints its warnings again. A step that reads other files calls `Reads` in `Run` for each place. Write steps so that the same files give the same result: one that reads the clock or the network gives a map that differs from build to build.

## Test build code

A test project compiles the `buildtime` files into itself and references the `Moonwell.BuildTime` package, not `Moonwell`, so the game's rules stay out of it. Put it in the map project's `tests` folder, which a new project's `.csproj` leaves out of the map with `<Compile Remove="tests/**" />`.

```text
MyMap\MyMap.csproj                          the map, with <Compile Remove="tests/**" />
MyMap\buildtime\CreepPath.cs                the build code
MyMap\tests\BuildTime\BuildTime.Tests.csproj
MyMap\tests\BuildTime\CreepPathTests.cs
```

```xml
<Project Sdk="Microsoft.NET.Sdk">

  <PropertyGroup>
    <TargetFramework>net10.0</TargetFramework>
    <Nullable>enable</Nullable>
  </PropertyGroup>

  <ItemGroup>
    <Compile Include="..\..\buildtime\**\*.cs" LinkBase="buildtime" />
  </ItemGroup>

  <ItemGroup>
    <PackageReference Include="Moonwell.BuildTime" Version="0.67.0" />
    <PackageReference Include="Microsoft.NET.Test.Sdk" Version="17.14.1" />
    <PackageReference Include="xunit" Version="2.9.3" />
    <PackageReference Include="xunit.runner.visualstudio" Version="3.1.4" />
  </ItemGroup>

</Project>
```

`BuildSteps.Run` runs a step as the build would and gives back what it left.

```csharp
using Moonwell.BuildTime;
using War3Net.Build.Environment;
using Xunit;

public class CreepPathTests
{
    private static readonly MapReader Map = new MapReader(@"..\..\..\..\..\map.w3x"); // from bin\Debug\net10.0

    [Fact]
    public void TheCreepsReachTheGoal()
    {
        var spawn = new Region { Name = "Spawn", Left = -256, Bottom = -256, Right = -128, Top = -128 };
        var goal = new Region { Name = "Goal", Left = 128, Bottom = 128, Right = 256, Top = 256 };
        var result = BuildSteps.Run<CreepPath>(Map.WithRegions(new[] { spawn, goal }));

        Assert.False(result.Failed, result.Failure);
        Assert.Empty(result.Warnings);
        Assert.Contains("\"Goal\"", result.GivenJson["Trees"]);
    }
}
```

| On the result | What it holds |
| --- | --- |
| `Given["Trees"]` | A value as the step gave it, to cast to its type. |
| `GivenJson["Trees"]` | The same as the JSON the build writes `Data` from. Read a value with `JsonDocument.Parse`. |
| `Warnings` | Each warning, in order. |
| `Failed`, `Failure` | Whether it stopped the build, and its line. What it gave and warned before is kept. |
| `Reports["water.png"]`, `ReportText("trees.txt")` | A report's bytes, or a text report's text. |

- `BuildSteps.Run<CreepPath>(mapFolder)` reads a map folder, and `BuildSteps.Run(new CreepPath(), map)` runs a step a test made itself.
- `map.WithRegions(regions)` is the same map with a test's own regions in place of its `war3map.w3r`, and `map.WithFile(name, bytes)` is it with one file added or stood in. The reader they come from is left as it was.
- A `Fail`, or any `BuildFailure`, is kept as the result's `Failure`. Any other exception goes up to the test as it was thrown.
- A test of a `BuildCheck` runs it with `BuildSteps.Run(check, map.WithSettings(settings))`, where `settings` is a `MapClassSettings`: `new MapClassSettings { CameraBounds = new MapBounds(-2048, -2048, 2048, 2048) }`.
- `dotnet test tests\BuildTime` runs them. `moonwell build` does not.

[Code at build time in the Moonwell guide](https://github.com/wc3-dev/moonwell/blob/v0.67.0/docs/guide/build-time.md)
