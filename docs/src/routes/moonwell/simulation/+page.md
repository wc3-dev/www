---
title: Simulated tests
description: Run a map's own code in .NET on a fake of the game, faster than real time, and check what its units, brains, and frames did with Moonwell.Simulation.
---

## What it is

`Moonwell.Simulation` runs a map's own code in .NET on a fake of the game, faster than real time: its components, brains, reactions, and timers, with units that walk, chase, and fight by their object data. A test plays a map's AI through a fight or a long game and checks what it decided. The same seed gives the same run.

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
    <PackageReference Include="Moonwell.Simulation" Version="0.67.0" />
    <PackageReference Include="Microsoft.NET.Test.Sdk" Version="17.14.1" />
    <PackageReference Include="xunit" Version="2.9.3" />
    <PackageReference Include="xunit.runner.visualstudio" Version="3.1.4" />
  </ItemGroup>

</Project>
```

`dotnet test MyMap.Tests` runs the tests. A map whose code names `Data`, `Placed`, or `Lua` needs a `moonwell build` first, which writes those classes for the compile. Moonwell's analyzer leaves a test project alone, so a test may loop over a dictionary such as `sim.World.Files`.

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

## What a start knows

A start gets what the map's last `moonwell build` worked out, from `build/generated/SimulatedStart.g.cs`, which the test project compiles with the map. So a simulation is one build behind: build the map with `moonwell build`, then compile the tests again, whenever the object data, the spells, or the constants change. The file holds the casting dummy's type, each spell's order, requirements, and targets, what each type trains, the hero experience table, and the day's hours of the map's constants. A map never built, or built before 0.49.0, has none of it. A development build says to build again when a cast has no dummy type registered.

A unit plays by its type's numbers, which are its object data's on .NET, or what `SetNumbers(typeId, new UnitNumbers { ... })` gives for units made from then on.

Each start is a fresh game. It takes every stat's links and bases away, puts the ready-made stats' limits back, and turns `StatsSystem.ShowTexts` back on. The game's state is static, so only one simulation runs at a time. Stop using the first before starting a second, and run tests one after the other.

## What the fake plays and what it does not

- A simulation does not play what a stock ability does itself. A class built on Storm Bolt has its damage and stun from the game's own ability, so a simulated cast spends the mana, starts the cooldown, and with `sim.World.PlaySpellEvents` on runs the class's `OnCasting`, `OnCast`, and `OnFinished`. The target's life is not lowered by the bolt. Test the numbers in the class (`ability.Default.Damage[level]`) and what the map's own code does in the events. Give the spell an effect with `sim.World.Dummies.Spell(abilityId, order, SpellKind.Target, (caster, target, x, y) => ...)` to play it.
- `PlaySpellEvents` is off by default. A cast made with it off spends the mana and starts the cooldown and runs none of the three reactions. A line on the screen and in `sim.Errors` names the switch, so a test that ends with `sim.Errors.ExpectNone()` fails on it.
- `sim.World.RunProduction = true` makes a simulation carry out orders to train, research, and build.
- A kill gives the heroes in range its experience, by the map's gameplay constants. `sim.World.KillsGiveExperience = false` turns it off for a map whose tests give the experience of a kill by hand.
- No destructable type is a tree until a test adds it to `sim.World.TreeTypes`.
- The ground is flat at 0 with no cliffs or hills unless the map references `Moonwell.Terrain` and has been built. Since 0.58.0 the ground is the map's own pathing. `new StartOptions { OpenGround = true }` gives any map open ground. `sim.InstallPathing()` installs it for a game started with no map.
- Units have no collision, so a fast simulation shows a squad's spots, pace, and orders, but not crowding.
- A start registers the map's save classes itself, so `SaveGame.Save` and `FromCode` work in a test.
- Files a player writes go to the folder the build would pick: `sim.World.Files` holds `MyRpg\settings.txt`. `sim.ReadFile(player, path)` and `sim.WriteFile(player, path, text)` read and write them. A person's slot is `Player 1` in a simulation.
- `sim.Leave(player)` makes a person leave in one call.
- `sim.World.Chat(player, "-go now")` types a line as a person. It throws for a slot no person plays.
- What the map printed is in `sim.World.Printed` for `Game.Print`, and in `PrintedTexts` for `player.Print`.

### Errors

`sim.Errors` keeps every error and refusal the map's game reported, in order and whole, in every build. `sim.Errors[i]` has the `Label`, `Message`, `Exception`, `Where`, `IsRefusal`, and `Time`. `sim.Errors.From("Label.")` picks those of a label, and `Clear()` forgets them. `new StartOptions { FailOnError = true }` makes the start, `Run`, or `RunUntil` that an error came in throw at once.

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

`RectOf(frame, aspect)` gives a `ScreenRect` with `Left`, `Bottom`, `Right`, `Top`, `Width`, `Height`, `Overlaps(other)`, and `Contains(other)`. The aspect is the window's width over height, 4:3 unless given. It follows the anchor and offset, `Fill`, `Attach` ties, the size, and the frame's own `Scale`. `ScreenRect.TopBar(aspect)` and `ScreenRect.Console()` are the boxes of the game's top bar and console. It throws for a frame with no size of its own here, such as a label's height, or one tied to a piece of the game's HUD. `Click(frame, player)` throws for a frame turned off for that player.

## Input and cameras

With [Input](/moonwell/input/) in the map, the simulation installs a fake input world before any `OnGameStart`. A test can then press keys, click the ground, and read each player's camera.

```csharp
sim.Press(Player.One, Key.Q, shift: true);
sim.ClickGround(Player.One, 100f, 100f);
var camera = sim.CameraOf(Player.One);
```

`KeyDown`, `KeyUp`, `PressMouse`, `ReleaseMouse`, `MoveMouse`, `Hover`, `LoseFocus`, and `RegainFocus` do the finer steps.

## Things to know

- The same simulation holds the physics and the spell templates. A missile, a push, or a knockback where nothing installed the ground reports "Moonwell.Terrain is not installed" in `sim.Errors`.
- `sim.World.Advance` moves the fake's time without the play, so units neither walk nor fight. Use `Run`.
- A removed unit's handle stays queued until the next clock advance. A test that checks a `WeakReference` after `Remove()` should run the simulation on before it collects.

[Simulation in the Moonwell guide](https://github.com/wc3-dev/moonwell/blob/v0.67.0/docs/guide/simulation.md)
