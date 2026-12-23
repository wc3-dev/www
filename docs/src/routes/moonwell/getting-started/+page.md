---
title: Getting Started
description: Install Moonwell 0.70, create a map with the CLI, and try the Champion template.
---

## Prerequisites

- Windows and the [.NET 10 SDK](https://dotnet.microsoft.com/download/dotnet/10.0).
- Warcraft III: Reforged on the current 3.0 patch. The build reads `common.j` and `Blizzard.j` from the install.
- A C# editor and, for editing the terrain or placing objects, World Editor.

The generated project targets `net10.0` and uses C# 13 for code compiled to Lua. The examples below follow Moonwell 0.70.0.

## Installation

```powershell
dotnet tool install --global Moonwell.Cli
moonwell --version
```

If Moonwell is already installed, update it with `dotnet tool update --global Moonwell.Cli`.

### Moving a map to a newer version

A map builds with the version its `Moonwell.*` package references name. When the installed CLI is newer, it passes the command on to the map's own version if this machine has it, and otherwise tells you how to install it.

To upgrade, set every `Moonwell.*` reference in the `.csproj` to the new version. Then read [what a map has to change](https://github.com/wc3-dev/moonwell/releases) for each version in between. Run `moonwell build` once before `dotnet build` or `dotnet test`, because it writes again what the older version generated.

A map made with 0.42.0 or earlier needs its object classes rewritten, and 0.70.0 no longer does that. Take it through 0.69.8 first and run that version's `moonwell migrate objects --write`.

### Another install folder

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

`moonwell run` builds `build\MyMap.w3x` and launches the game with that map. The first build downloads the Moonwell packages, so it takes longer than later ones. Use `moonwell build` if you only want the archive. Open the source folder `map.w3x/` in World Editor when you want to edit the map.

### Options for a new map

| Option | What it does |
| --- | --- |
| `--packages AI,Kit` | Turns on the named packages. `--packages all` turns on every one. |
| `--size 128 128` | Sets the ground's size in tiles, from 32 to 480 in steps of 32. The default is 64 by 64. |
| `--tileset Ashenvale` | Sets the ground, cliffs, and lighting. The default is Lordaeron Summer. It does not go with `--melee`. |
| `--melee` | Makes a melee map with four starts, each with a gold mine and trees. |
| `--namespace MyGame` | Sets the code's namespace when the one made from the name does not suit. |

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

`MyMap.csproj` references `Moonwell.Objects`. The other packages are listed as comments in the project file. Take the comment off a line to turn that package on.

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

The Champion inherits the Paladin's object data. Its constructor sets declared values on `Default`: 200 extra maximum life, and Smite in place of Holy Light. `Components.Add` gives each Champion a kill counter.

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
            Default.Name = "Champion";
            Default.MaxLife += 200;
            Default.HeroAbilities.Replace<Human.Abilities.HolyLight, Smite>();
            Components.Add(new KillCounter());
        }
    }
}
```

### `Heroes/Smite.cs`

Smite inherits Storm Bolt. `Levels` sets its damage by level and `Default.Describe` uses those values in the tooltip. The cast reaction reads the target's localized name on the caster's owner's machine.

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
            Default.Name = "Smite";
            Default.Damage = Levels(75f, 150f, 225f);
            Default.Describe("Smite", tip => $"Deals {tip[Default.Damage]} damage and stuns the target.");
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
