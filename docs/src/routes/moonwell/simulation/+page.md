---
title: Simulated tests
description: Run a map's own code in .NET on a fake of the game, faster than real time, and check what its units, brains, and frames did with Moonwell.Simulation.
---

## What it is

`Moonwell.Simulation` runs a map's own code in .NET on a fake of the game, faster than real time: its components, brains, reactions, and timers, with units that walk, fight, cast, train, and build by their object data. A test plays a map's AI through a fight or a long game and checks what it decided. The same seed gives the same run.

It goes in a test project beside the map project, or in the map project's `tests` folder. A new project's `.csproj` leaves `tests` out of the map with `<Compile Remove="tests/**" />`, because the build compiles every other `.cs` under the map project into the map. Only the test project references `Moonwell.Simulation`.

```text
MyMap\MyMap.csproj                the map
MyMap.Tests\MyMap.Tests.csproj    the tests
MyMap.Tests\GuardTests.cs
```

```xml
<Project Sdk="Microsoft.NET.Sdk">

  <PropertyGroup>
    <TargetFramework>net10.0</TargetFramework>
  </PropertyGroup>

  <ItemGroup>
    <ProjectReference Include="..\MyMap\MyMap.csproj" />
    <PackageReference Include="Moonwell.Simulation" Version="0.70.1" />
    <PackageReference Include="Microsoft.NET.Test.Sdk" Version="17.14.1" />
    <PackageReference Include="xunit" Version="2.9.3" />
    <PackageReference Include="xunit.runner.visualstudio" Version="3.1.4" />
  </ItemGroup>

</Project>
```

`dotnet test MyMap.Tests` runs the tests. A map whose code names `Data`, `Placed`, or `Lua` needs a `moonwell build` first, which writes those classes for the compile. Moonwell's analyzer leaves a test project alone, because its code runs on .NET only.

## A first test

```csharp
using Moonwell;
using Moonwell.AI;
using MyMap;
using Xunit;

[assembly: CollectionBehavior(DisableTestParallelization = true)] // one simulation at a time

public class GuardTests
{
    [Fact]
    public void AWatcherAnswersTheAlarmOnce()
    {
        var sim = Simulation.Start<Settings>(seed: 7);          // the map's start, as the game runs it
        var guard = Unit.Create(ObjectTypes.FourCC("hfoo"), Player.One, 0f, 0f, Game.Instance);
        guard.Add(new Watcher { HomeX = 0f, HomeY = 0f });
        var raider = Unit.Create(ObjectTypes.FourCC("ogru"), Player.Two, 1500f, 0f, Game.Instance);
        Player.One.Blackboard().Set(Watcher.Alarm, raider);

        sim.Run(1f);                                            // the guard's brain thinks on its own meanwhile
        Assert.Equal(1, sim.OrdersOf(guard));                   // one attack reached the game, not one a think
        Assert.True(guard.X > 0f);                              // and it is on its way
        sim.Errors.ExpectNone();
    }

    [Fact]
    public void TheRaidersAreBeaten()
    {
        var sim = Simulation.Start<Settings>();
        Assert.True(sim.RunUntil(() => sim.Alive(Player.Two) == 0, 600f)); // ten minutes of the map's own raids
        Assert.True(sim.Alive(Player.One) > 0);
    }
}
```

A test asks the map's own objects for most things: `unit.Life`, `player.Gold`, `player.HasWon`, `unit.CurrentOrder`. `sim` starts and runs the game, and `sim.World` has what the map's code cannot do or read.

| Call | What it does |
| --- | --- |
| `Simulation.Start<Settings>(seed)` | Starts the map as the game would. It puts the map's slots playing on their teams, registers its object classes, adds its `Components` and `PlayerComponents`, then runs every `OnGameStart`. The seed gives the dice of the attacks, and the map's own random numbers. |
| `Simulation.Start(map)` | The same, with a map the test made before the call. |
| `Simulation.Start()` | Starts an empty game, with nothing of the map's, for units and brains the test makes by id. |
| `Simulation.Start<Settings>(components: [...])` | Starts those components in place of the map's `Components`, to test a mode the map's start leaves out. |
| `sim.Run(seconds)` | Plays steps of 0.02 seconds. Calls add up, so 27 calls of `Run(0.25f)` play the same steps as one `Run(6.75f)`. |
| `sim.RunUntil(check, seconds)` | Stops at the first step its check holds and gives true, or false when it never did. |
| `sim.OrdersOf(unit)`, `sim.StoodOf(unit)` | The orders the unit was given, repeats included, and the seconds it stood at their holds. |
| `sim.Alive(player)` | The player's units alive and not removed. Moonwell's dummies are left out. |
| `sim.Time` | The game's seconds so far. |
| `sim.Errors` | Every error and refusal the map's game reported. `ExpectNone()` at a test's end throws with every line. |

Every standard class is known by its game id, so `hero.AddAbility<Human.Abilities.StormBolt>()` and `Unit.Create<Human.Units.Footman>(...)` work in every start. The map's own classes are known only with the map's start.

`new StartOptions { ... }` changes a start. `People = 3` seats only the first three people, `Slots` gives slots of the test's own, `OpenGround = true` gives open ground, `Production = false` has orders to train and build come to nothing, and `FailOnError = true` makes the start or `Run` that an error came in throw at once.

## Build first

A start gets what the map's last `moonwell build` worked out: the casting dummy, each spell's order and targets, what each type trains, the hero constants, the length of the day, and the ground. So a simulation is one build behind. Build the map with `moonwell build`, then compile the tests again, whenever the object data, the spells, the terrain, or the constants change.

A map never built plays with the standard constants on open ground, and a cast through a dummy (`CastOn`, `CastAt`) stops the next `Run` with a message that says to build.

Each start is a fresh game. One simulation runs at a time, because the game's state is static. A later start takes the game from the one before, whose `Run` then throws.

## Where the numbers come from

Units, items, abilities, and upgrades have the numbers of their object data. An object made in World Editor with no class is not read, so give it numbers, or give any type others. They hold for what is made from then on.

```csharp
sim.SetNumbers(id, new UnitNumbers { Life = 420f, MoveSpeed = 270f, AttackRange = 90f, AttackCooldown = 1.35f, Damage = 11 });
sim.SetAbility(bolt, new AbilityNumbers { Levels = 3, Order = "thunderbolt", Cooldown = [9f], ManaCost = [75, 85, 95], Range = [600f] });
```

`SetItem`, `SetProduction`, and `SetUpgrade` do the same for items, what a building makes, and research.

## What the fake plays and what it does not

It plays:

- **Walking.** With [Terrain](/moonwell/terrain/) or [Pathing](/moonwell/pathing/) in the map, units go round walls, water, buildings, and trees. Without either they walk straight.
- **Fighting.** Idle units find enemies, chase, and swing. Every hit goes through the stages of the damage package. `AcquireRange = 0` keeps a unit still.
- **Casting.** An order to cast spends the mana, starts the cooldown, and runs `OnCasting`, `OnCast`, and `OnFinished`. It is refused as in the game.
- **Production.** Orders to train, research, upgrade, and build are paid for, queued, and finished, with food.
- **Heroes.** Kills give experience, and levels and attributes give what the map's constants say.
- **The rest of a game.** Transports, item use and item tables, regeneration, and the hour of the day.

It does not play:

- What a stock ability, aura, or item does itself. A class built on Storm Bolt gets its damage and stun from the game, so a simulated cast does not lower the target's life. Test the numbers in the class (`ability.Default.Damage[level]`) and what your code does in the events, or give the effect with `sim.World.Spell(abilityId, order, SpellKind.Target, (caster, target, x, y) => ...)`.
- Units that crowd and push. They walk through each other.
- Fog and sight, a second weapon, mining, repair, and rally points.
- What World Editor placed: units, regions, cameras, and sounds.
- Raw natives. `Natives.X` has no body on .NET, so a call to one stops the run with its name. Keep it behind `#if MOONWELL_LUA`, which the map's build defines.

So a simulation shows how the map's own logic decides, not exactly how a fight ends in the game.

## People, texts, and files

```csharp
sim.World.Chat(Player.One, "-wave 3");                  // a line as a person types it
sim.World.PlayerSelects(Player.One, hero);
sim.World.PlayerOrders(hero, "smart", raider);          // a person's order
sim.World.PressEsc(Player.One);
sim.Leave(Player.Two);

Assert.Contains("Wave 3", sim.World.Printed);           // every line, to everyone or to one player
Assert.Contains("Welcome", sim.World.PrintedTo(Player.One));
```

- `sim.World.LocalSlot` is the machine the test looks from, slot 0 unless set. `Local.For` runs for that player only.
- `sim.ReadFile(player, path)` and `sim.WriteFile(player, path, text)` read a player's file and put one in place. Each person has files of their own.
- Save classes work with no setup. A person's slot is named `Player 1` in a simulation, and a save is sealed with that name.

### Errors

`sim.Errors` keeps every error and refusal the map's game reported, in order and whole, in every build. `sim.Errors[i]` has the `Label`, `Message`, `Exception`, `Where`, `IsRefusal`, and `Time`. `sim.Errors.From("Label.")` picks those of a label, and `Clear()` forgets them.

## Frames

Frames run on a fake, so a test can press a button, type a line, and ask where a frame lies.

```csharp
var sim = Simulation.Start<Settings>();
var panel = Screen.Add(new Panel { Width = 0.3f, Height = 0.2f }, Game.Instance);
var button = Screen.Add(new Button { Text = "Buy", Width = 0.1f, Height = 0.03f }, Game.Instance);
var rect = sim.RectOf(panel, 16f / 9f);            // where it lies on a 16:9 window
Assert.False(rect.Overlaps(ScreenRect.Console())); // clear of the game's console
sim.Click(button, Player.One);                     // a click on a button
sim.TypeInChat(Player.One, "-go");                 // a chat line, as a person types it
```

`RectOf(frame, aspect)` gives a `ScreenRect` with `Left`, `Bottom`, `Right`, `Top`, `Width`, `Height`, `Overlaps(other)`, and `Contains(other)`. The aspect is the window's width over height, 4:3 unless given. It follows the anchor and offset, `Fill`, `Attach` ties, the size, and the frame's own `Scale`. `ScreenRect.TopBar(aspect)` and `ScreenRect.Console()` are the boxes of the game's top bar and console. It throws for a frame with no size of its own here, such as a label's height, or one tied to a piece of the game's HUD. `Click(frame, player)` throws when that player could not click the frame. `sim.Of(frame)` reads what a frame shows, such as its `Text` and `Shown`, and `sim.ShownTo(frame, player)` whether a player sees it.

## Input and cameras

With [Input](/moonwell/input/) in the map, a test can press keys and click the ground. With [Camera](/moonwell/camera/), it can read each player's camera.

```csharp
sim.Press(Player.One, Key.Q, shift: true);
sim.ClickGround(Player.One, 100f, 100f);
var camera = sim.CameraOf(Player.One);
```

`KeyDown`, `KeyUp`, `PressMouse`, `ReleaseMouse`, `MoveMouse`, `Hover`, `LoseFocus`, and `RegainFocus` do the finer steps.

## Things to know

- With [Terrain](/moonwell/terrain/) or [Pathing](/moonwell/pathing/) in the map, a simulation has the map's own size, water, tiles, and pathing on flat ground. `sim.Ground` changes it, as in `sim.Ground!.Block(0f, 0f, 512f, 128f)`.
- Missiles, pushes, knockbacks, walls, and the spell templates move and hit as in the game.
- [Areas](/moonwell/areas/) hear units enter and leave, except one made from a World Editor region, which is not read.
