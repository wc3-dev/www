---
title: Melee maps
description: Give a map the game's own melee start and melee victory, with a race of your own if it has one, with Moonwell.Melee.
---

## Add the package

A melee game is the one the game's own melee maps play. Each player starts with a hall and workers by its race, builds and fights, a team with no building left loses, and the last players standing win. A map of your own gets the same rules from `Moonwell.Melee`: two game components and one class of data, with a race of the map's own where it has one.

```xml
<PackageReference Include="Moonwell.Melee" Version="0.67.0" />
```

Its types are in the `Moonwell` namespace, and a map that does not reference it carries none of its code.

## The shortest map

An open lobby for four, in which the players pick race, team, and computers, with a gold mine by each start place that the map's editor placed:

```csharp
using Moonwell;

public sealed class Skirmish : Map
{
    public Skirmish()
    {
        Name = "Skirmish";
        Melee = true;
        Slots.Open(4);
        Components.Add(new MeleeStart(), new MeleeVictory());
    }
}
```

`moonwell new Skirmish --melee` makes this map, with four starts and a mine and trees by each. Each player has the race the lobby gives it. Add the two components in the map's constructor, as above, so that they hear `OnGameStart` with the others.

## The start

`MeleeStart` makes the game's melee start, in the order the game's own makes it, once, when the game starts, on every machine alike. Each step has a property that changes it, and turns it off when it is set to `null`, 0, or `false`.

| Step | Property | Unless set |
| --- | --- | --- |
| The time of day | `TimeOfDay` | 8 |
| How many heroes a player may have | `HeroLimit` | 3 |
| How many of each type of hero | `HeroTypeLimit` | 1, for the 16 heroes of the four races and the nine of a tavern |
| Scrolls of Town Portal for the first heroes trained or hired at a tavern | `TownPortals` | 1 |
| Gold and lumber | `Gold`, `Lumber` | 500 and 150 |
| Creeps and critters cleared round each start place | `ClearRadius` | 1500 |
| Each player's hall, workers, and hero token, and the camera | `Units` | true |
| The game's script for each computer, and shared vision and control with the computers allied to it | `Computers` | true |

The gold, lumber, and portal numbers are those of The Frozen Throne, which Reforged plays. A race's hero limit does not raise a limit the map has set lower already. To change a step, set the property in a start of your own:

```csharp
public sealed class Tuning : MeleeStart
{
    public Tuning()
    {
        Gold = 1000;
        Lumber = 300;
        HeroLimit = 2;
        TimeOfDay = 12f;
    }
}
```

What a player gets by its race:

| Race | Start |
| --- | --- |
| Humans | A Town Hall, with the Call to Arms, and five Peasants. |
| Orcs | A Great Hall and five Peons. |
| Undead | A Necropolis, three Acolytes, and a Ghoul. |
| Night Elves | A Tree of Life and five Wisps. |

- With a gold mine within 2000 of its start place, the workers stand 320 from it on the line toward the start place, and the hall stands at the start place. The Night Elves' Tree of Life stands beside the mine instead and entangles it. The Undead's mine is replaced with a haunted one with the same gold, and the ground round their workers is blighted.
- With no mine, the hall is at the start place and the workers stand in a row 224 south of it. The Undead blight the start place.
- Each player starts with one free hero token. A player of a race the game's start knows no hall for gets nothing.
- A computer starts the script of its race.

## The victory

`MeleeVictory` is the game's melee victory and defeat.

- A team with no building left loses: every player of it who has no result yet is lost by `player.Lose()`. A building still being built or upgraded counts, and so does one a lost ally left on the map.
- When the players still in the game have no enemy among them, each wins by `player.Win()`. Two players are not enemies when each is passive toward the other and each has allied victory set. A player who left, or has a result already, is out of the game.
- A player with buildings and no hall is crippled. It is warned, a timer window of 120 seconds is shown to it, and when the time is up the game shows its buildings to its enemies. Starting a hall ends the exposure.
- A check runs when a building dies, is cancelled, starts, changes hands, or changes type, when an alliance changes, when a player leaves, and once two seconds into the game. It never runs on a timer of its own.
- A game of one player wins when the first check runs, as the game's own does. A development build, which is how a map is started alone, holds the check off and says so in its log. A release build gives the victory.
- An observer gets no start, no defeat, and no say in who is left.

Read the results with `Player.HasWon` and `Player.HasLost`. Two methods can be overridden: `IsStanding(Player)`, whether a player holds its team up (a living building unless changed), and `HasHall(Player)`, whether it has a hall (a living building that is a town hall unless changed). A map whose win is something else leaves `MeleeVictory` out and keeps `MeleeStart`.

```csharp
public sealed class FirstBlood : MeleeVictory
{
    protected override bool IsStanding(Player player) => base.IsStanding(player);
    protected override bool HasHall(Player player) => base.HasHall(player);
}
```

### Halls and their class

A hall that upgrades, such as a Town Hall to a Keep, stays the same C# object of the class it was made as. So `unit is Keep` is false afterwards, and `unit.TypeId` is what tells. Ask `unit.IsTownHall` for a hall, which reads the unit type's classification, or compare `TypeId` with the id of the type you mean.

## A race of the map's own

A race is one `MeleeRace`: its hall, its worker and how many, others that start beside them, its heroes, its computer script, and what it does to the mine it starts by. `MeleeRace.Human`, `.Orc`, `.Undead`, and `.NightElf` are the game's four. A map overrides `RaceOf` in a `MeleeStart` of its own.

```csharp
public sealed class SpiderStart : MeleeStart
{
    protected override MeleeRace? RaceOf(Player player)
    {
        if (player.Race == Race.Undead)
        {
            return new Spiders();
        }

        return base.RaceOf(player);
    }
}

public sealed class Spiders : MeleeRace
{
    public Spiders()
    {
        Hall = ObjectTypes.FourCC("h000");
        Worker = ObjectTypes.FourCC("h001");
        Workers = 4;
        Heroes = new[] { ObjectTypes.FourCC("H000") };
        CrippledWarning = "Spin a nest within two minutes or be seen.";
    }

    public override Unit? OnStart(Player player, Unit hall, Unit? mine, float startX, float startY)
    {
        mine?.AddAbility(ObjectTypes.FourCC("A000"));
        return mine;
    }
}
```

The lobby has no fifth race to pick, so this example gives its race to the place of a stock one: an Undead player starts as Spiders. A map with fixed slots can name any race in a `Slot` and read it the same way. The map uses it with `Components.Add(new SpiderStart(), new MeleeVictory());`.

`OnStart` runs once the player's hall stands and before its workers do, with the nearest gold mine or `null`. It may change or replace the mine. A race's workers stand where `MineSpots` says by a mine, or in a row. Its hall stands by the mine when `HallDistance` is set, as the Night Elves' does. Put the types of its heroes in `Heroes` so that `HeroTypeLimit` limits them.

## Things to know

- The package does not do the random heroes flag or the tournament's early finish.
- It does not do the camera's quick-position hotkey, the start's preload files, or a start for a race of the game that no stock race stands for.
- It gives no result to an observer when the game ends.

[Melee rules in the Moonwell guide](https://github.com/wc3-dev/moonwell/blob/v0.67.0/docs/guide/melee.md)
