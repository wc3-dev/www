---
title: Getting Started
description: Install Moonwell 0.26, create a map with the CLI, and try the Champion template.
---

## Prerequisites

- Windows and the [.NET 10 SDK](https://dotnet.microsoft.com/download/dotnet/10.0).
- Warcraft III: Reforged. Moonwell targets the current Reforged game and its map data.
- A C# editor and, for editing the terrain or placing objects, World Editor.

The generated project targets `net10.0` and uses C# 13 for code compiled to Lua. The examples below follow Moonwell 0.26.0.

## Installation

```powershell
dotnet tool install --global Moonwell.Cli
moonwell --version
```

If Moonwell is already installed, update it with `dotnet tool update --global Moonwell.Cli`. Match the Moonwell package references in your existing map's `.csproj` to the CLI version you use to build.

If Warcraft III is installed outside its default location, point `MOONWELL_WAR3` at the install folder:

```powershell
$env:MOONWELL_WAR3 = 'D:\Games\Warcraft III'
```

## Create and run the template

```powershell
moonwell new MyMap
cd MyMap
moonwell run
```

`moonwell run` builds `build\MyMap.w3x` and launches the game with that map. Use `moonwell build` if you only want the archive. Open the source folder `map.w3x/` in World Editor when you want to edit the map.

## What's in the template?

```text
MyMap/
├── MyMap.csproj
├── Map.cs
├── Start.cs
├── Heroes/
│   ├── Champion.cs
│   ├── KillCounter.cs
│   └── Smite.cs
└── map.w3x/
```

`MyMap.csproj` references `Moonwell.Objects`. Optional package references are provided as comments in the project file.

### `Map.cs`

The one concrete `Map` subclass sets the map's metadata and registers `Start` as a starting game component.

```csharp
using Moonwell;

namespace MyMap
{
    /// <summary>The map's settings, and the components the game starts with.</summary>
    public sealed class Settings : Map
    {
        public Settings()
        {
            Name = "MyMap";
            Author = "";
            Description = "A map made with Moonwell.";
            RecommendedPlayers = "1";
            Components.Add(new Start());
        }
    }
}
```

### `Start.cs`

`OnGameStart` prints the Moonwell version, creates a Champion at Player 1's start location, and adds three Footmen owned by Neutral Aggressive. `Unit.Create<T>` takes the owning player and lifetime scope separately.

```csharp
using Moonwell;
using Moonwell.Objects;
using MyMap.Heroes;

namespace MyMap
{
    /// <summary>Shows everyone the Moonwell version, gives the first player a champion at their start location, and puts three footmen nearby to fight.</summary>
    public sealed class Start : GameComponent
    {
        public override void OnGameStart()
        {
            Game.Print("Moonwell " + Package.Version);

            var player = Player.One;
            var x = player.StartX;
            var y = player.StartY;
            Unit.Create<Champion>(player, x, y, Game.Instance);

            var enemy = Player.NeutralAggressive;
            for (var i = 0; i < 3; i++)
            {
                Unit.Create<Human.Units.Footman>(enemy, x - 200f + i * 200f, y + 600f, Game.Instance);
            }
        }
    }
}
```

### `Heroes/Champion.cs`

The Champion inherits the Paladin's object data. Its constructor gives it 200 extra maximum life, replaces Holy Light with Smite, and attaches a kill counter to each Champion.

```csharp
using Moonwell;
using Moonwell.Objects;

namespace MyMap.Heroes
{
    /// <summary>A Paladin of the map's own: Smite in place of Holy Light, and a kill counter from the start.</summary>
    [ObjectId("H001")]
    public sealed class Champion : Human.Units.Paladin
    {
        public Champion()
        {
            Name = "Champion";
            MaxLife = MaxLife + 200;
            HeroAbilities.Replace<Human.Abilities.HolyLight, Smite>();
            Components.Add(new KillCounter());
        }
    }
}
```

### `Heroes/Smite.cs`

Smite inherits Storm Bolt. `Levels` sets its damage by level and `Describe` uses those values in the tooltip. The cast reaction reads the target's localized name on the caster's owner's machine.

```csharp
using Moonwell;
using Moonwell.Objects;

namespace MyMap.Heroes
{
    /// <summary>A Storm Bolt with damage of its own, which tells the caster's owner whom it was thrown at.</summary>
    [ObjectId("A001")]
    public sealed class Smite : Human.Abilities.StormBolt
    {
        public Smite()
        {
            Name = "Smite";
            Damage = Levels(75f, 150f, 225f);
            Describe("Smite", tip => $"Deals {tip[Damage]} damage and stuns the target.");
        }

        public override void OnCast(Cast cast)
        {
            // A unit's name is in each player's own language, so it is read on the owner's machine only.
            Local.For(cast.Caster.Owner, () =>
            {
                var target = cast.Target == null ? "nothing" : cast.Target.Name;
                cast.Caster.Owner.Print("Smite, level " + cast.Level + ", at " + target);
            });
        }
    }
}
```

### `Heroes/KillCounter.cs`

The component keeps a kill count for its unit, prints the total to its owner, and heals the unit when it gets a kill.

```csharp
using Moonwell;

namespace MyMap.Heroes
{
    /// <summary>Counts the unit's kills, tells its owner each time, and heals the unit a tenth of its life.</summary>
    public sealed class KillCounter : UnitComponent
    {
        private int kills;

        public override void OnKill(Unit killedUnit)
        {
            kills++;
            Unit.Owner.Print("Kills: " + kills);
            Unit.Life += Unit.MaxLife * 0.1f;
        }
    }
}
```

## Next steps

- [Project & World Editor](/moonwell/project-and-editor/) for the source map, custom assets, and object placement.
- [Objects](/moonwell/objects/) for fields, explicit IDs, and replacing standard objects.
- [Actors, Components & Reactions](/moonwell/components-and-reactions/) for runtime behavior and lifetime scopes.
- [CLI & Build](/moonwell/reference/cli-and-build/) for watching, importing, and building a release.
