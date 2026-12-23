---
title: AI
description: Give units, players, and the game brains that think, choose by scores, run behaviour trees, march along routes and in squads, and fight on the way with Moonwell.AI.
---

## Add the packages

```xml
<PackageReference Include="Moonwell.AI" Version="0.70.1" />
<PackageReference Include="Moonwell.AI.Combat" Version="0.70.1" />
```

`Moonwell.AI` gives brains and blackboards, scoring, behaviour trees, marches, and squads. `Moonwell.AI.Combat` builds on it for units that walk a lane, pick their targets, cast, and pull back. Both have a namespace of their own: `Moonwell.AI` and `Moonwell.AI.Combat`.

## Brains and blackboards

A brain is a component: a `UnitBrain`, a `PlayerBrain`, or a `GameBrain`. It is added like any other, hears its actor's reactions, and ends with it. Its `Think` runs every `ThinkEvery` seconds, when woken, or both. A `ThinkEvery` of 0, the default, thinks only when woken.

```csharp
using Moonwell.AI;

public sealed class Watcher : UnitBrain
{
    public static readonly Fact<Unit?> Alarm = new Fact<Unit?>("alarm");           // written by the map
    static readonly Fact<bool> Hurt = new Fact<bool>("hurt", keep: 0.5f,           // worked out when read
        read: board => board.Unit!.Life < board.Unit!.MaxLife / 2f);

    public float HomeX, HomeY;

    protected override void OnAdded() => ThinkEvery = 0.25f;

    public override void OnDamaged(Damage damage) => Wake(); // think now, not at the next tick

    protected override void Think()
    {
        var raider = Read(Alarm);
        if (Read(Hurt))
        {
            OrderAt(Orders.Move, HomeX, HomeY);
        }
        else if (raider != null)
        {
            OrderOn(Orders.Attack, raider); // reaches the game once, not every think
        }
    }
}

unit.Add(new Watcher { HomeX = unit.X, HomeY = unit.Y });
player.Blackboard().Set(Watcher.Alarm, raider); // every watcher of the player reads it
```

- `ThinkEvery` is rounded to whole steps of 0.02 seconds, and is at least one step. Brains spread their first thinks over their tick, so 1,000 brains started at once do not all think in one step.
- `Wake()` has the brain think at the next step, once, however many wakes come.
- A unit brain does not think while its unit is stunned. It forgets its last order, so the unit is ordered anew when the stun ends.
- A fact is a typed key made once, as a static readonly field. `blackboard.Set(fact, value)` writes it and `Remove` takes it off. `Read` gives `default` (0, false, null) when nothing holds it, and `Age` gives the seconds since it was written.
- A worked-out fact has a `read` function instead. Its value is kept and given again until it is older than `keep` seconds. `Set` on one is refused.
- Each brain has a blackboard of its own. Each player has one (`player.Blackboard()`), and so has the game (`Game.Instance.Blackboard()`). A read goes up a chain and the first blackboard holding the fact wins: a unit brain's, then its unit's owner's, then the game's.
- A unit brain's `Order`, `OrderAt`, and `OrderOn` reach the game only when the order is new. A repeat is dropped while the unit still carries it out. The unit's own `Order`, `OrderAt`, and `OrderOn` send every time.
- Brains and blackboards are the same on every machine, so think, read, and write outside `Local.For`.

### Full control

A unit brain leans on the game by default: between its orders the game's own unit AI acts. An idle unit picks enemies near it and fights them, hits back, and a creep goes home. Set `FullControl = true` in `OnAdded`, and the unit does only what code orders. Every order that is not from code is answered with hold position at the next step, and the brain thinks again.

`Build<T>(x, y)` on a worker's brain builds a building, and `Unit.Train<T>()` in a building's brain trains a unit. Both count as orders from code.

## Choosing by scores

A brain with several things it could do can score each one at every think and run the best. An option's score comes from facts on the blackboard, each put through a curve.

```csharp
public sealed class Grunt : UnitBrain
{
    static readonly Fact<float> Life = new Fact<float>("life", keep: 0.25f,
        read: board => board.Unit!.Life / board.Unit!.MaxLife);
    static readonly Fact<int> EnemiesNear = new Fact<int>("enemies near", keep: 0.5f, read: board =>
        Find.InRange<Unit>(board.Unit!.X, board.Unit!.Y, 600f, u => board.Player!.IsEnemy(u.Owner)).Count);

    public float HomeX, HomeY, GoalX, GoalY;
    readonly Choice choice;

    public Grunt()
    {
        choice = new Choice
        {
            new Option("flee", Flee)
            {
                { Life, Curve.Falling },               // life is 0..1 already
                { EnemiesNear, 0, 6, Curve.Rising },   // 0 to 6 enemies, scaled to 0..1
            },
            new Option("fight", Fight) { { Life, Curve.S(0.3f, 10f) } },
            new Option("rest", Rest, weight: 0.2f),    // no inputs: scores its weight
        };
    }

    protected override void OnAdded() => ThinkEvery = 0.25f;

    protected override void Think() => choice.Run(Blackboard); // scores the options and runs the best

    void Flee() => OrderAt(Orders.Move, HomeX, HomeY);
    void Fight() => OrderAt(Orders.Attack, GoalX, GoalY);
    void Rest() => Order(Orders.Stop);
}
```

- An option is a name, the method it runs, and a `weight` (1 unless given). Its inputs go in braces after it, each a fact and a curve. A float fact with no range is taken as 0..1 already. With a range, the value is scaled from min to max and clamped. A bool fact is 0 or 1.
- An option's score is its inputs' scores multiplied, evened out over how many there are (the square root for two), times its weight. An option with no inputs scores its weight.
- Inputs are read in the order added, and once one scores 0 the option scores 0 and the facts after it are not read. Put a fact that rules an option out first, and a costly worked-out one last.
- `choice.Run(board)` runs the best option. On a tie the first added wins. The option it picked stays `Current` until another scores more than its score times 1 + `Keep` (0.1 unless set), which stops a unit flipping between two options that score about the same.
- An option scoring 0 never wins. When every option scores 0, nothing runs and `Current` is null.
- `Pick(board)` gives the winner without running it, and `option.Score(board)` gives one score.

| Curve | Gives |
| --- | --- |
| `Curve.Rising` | x |
| `Curve.Falling` | 1 - x |
| `Curve.Line(from, to)` | A straight line from `from` at 0 to `to` at 1. |
| `Curve.Power(exponent)` | x to the power `exponent`. Above 1 it rises late. |
| `Curve.S(middle, steepness)` | 0.5 at `middle`, sharper the higher `steepness`. A negative one falls. |
| `Curve.Step(at)` | 0 below `at`, 1 from `at` on. |
| `Curve.Points(x, y, x, y, ...)` | Straight lines between the points. |

Weights, ranges, and whole curves can come from a CSV in `data`, a curve as its `Points` in one list column. See [Data files and JSON](/moonwell/data-files/).

## Behaviour trees

A brain can think with a behaviour tree: nodes built once, run from the root at each think, going on where the last pass left off.

```csharp
using Moonwell.AI;
using static Moonwell.AI.Nodes;

public sealed class Sentry : UnitBrain
{
    public static readonly Fact<Unit?> Alarm = new Fact<Unit?>("alarm");
    static readonly Fact<bool> Hurt = new Fact<bool>("hurt", keep: 0.5f,
        read: board => board.Unit!.Life < board.Unit!.MaxLife * 0.5f);

    public float HomeX, HomeY;
    public Route? Out, Back;
    readonly Tree tree;

    public Sentry()
    {
        tree = new Tree(this,
            Select(
                When(Hurt, MoveTo(() => HomeX, () => HomeY)),   // cuts in when Hurt turns true
                When(Alarm, Attack(Alarm)),
                Repeat(Sequence(FollowRoute(() => Out), FollowRoute(() => Back)))));
    }

    protected override void OnAdded() => ThinkEvery = 0.25f;
    protected override void Think() => tree.Run();
}
```

`tree.Run()` is one pass from the root and gives `Status.Running`, `Succeeded`, or `Failed`. A node is in one tree at one place, so each brain builds its own.

| Node | What it does |
| --- | --- |
| `Sequence(...)`, `Select(...)` | Run children in order until one fails, or until one succeeds. |
| `Parallel(...)` | Runs every child at each pass, failing as soon as one fails. |
| `Repeat(child, times)`, `Invert`, `Succeed` | Start a child anew, swap its result, or succeed however it ends. |
| `If(condition)`, `When(condition, child)` | Check once, or run the child while the condition holds. They take a function or a `Fact<bool>`. |
| `Wait(seconds)`, `Cooldown(seconds, child)`, `Timeout(seconds, child)` | Wait, delay a restart, or halt a child that runs too long. |
| `Do(() => ...)` | A leaf of your own function. |
| `MoveTo(x, y)`, `Attack(target)`, `FollowRoute(route)`, `AttackMoveRoute(route)` | Order the unit through its brain. |
| `KeepPlace(squad)` | Keep the unit at its place in a [squad](#squads). |
| `Cast(order)`, `Cast<T>()`, `UseItem(item)`, `Build(typeId, x, y)` | Cast a spell, use an item, or build. |
| `Pick(new Option("flee", child) { { Life, Curve.Falling } }, ...)` | Run the child with the best score, re-scored at each pass. The options and curves are those of [choosing by scores](#choosing-by-scores). |

A `When` directly in a `Select` is watched. While a child below it runs on, the first `When` above it whose condition holds cuts in, and the child that ran is stopped. A map's own node derives from `Node` and overrides `Start`, `Run`, and `Stop`. Keep thresholds and timings in a `data` file and read them through `Data`.

A route comes from `unit.FindPath(x, y)` (see [Pathing](/moonwell/pathing/)) or a procedural road's `road.Toward(place)` (see [Procedural maps](/moonwell/procedural-maps/)).

## Marches

`MarchWalker` has a unit march along a route and leaves the walking and the fighting to the game.

```csharp
unit.Add(new MarchWalker(Route.Through(spawn, bend, gate))); // or unit.FindPath(x, y), or a procgen road
```

- It has the unit attack-move to each point of the route in turn. The game picks the targets on the way.
- A unit that stands idle short of the end is sent on again, at most once in `Throttle` seconds (1 unless set). One in a transport is sent nothing.
- `AttackMoveRoute(() => Route)` is the same march as a node of a tree.

## Lane walkers

`Moonwell.AI.Combat` has a ready `LaneWalker` brain for units that walk a route and pick for themselves what they fight and cast.

```csharp
using Moonwell.AI.Combat;

unit.Add(new LaneWalker(road)                              // a Route: a procgen road, or unit.FindPath(x, y)
{
    MeetRange = 600f,                                      // 0, the default: the unit's acquisition range
    Targets = { Target.Nearest, Target.Weakest.Weight(2f), Target.By(u => u is Hero ? 1f : 0.3f) },
    Spells =
    {
        Spell.On<StormBolt>().When((fighter, unit) => unit is Hero),                    // on its target
        Spell.Self<ThunderClap>().When((fighter, unit) => fighter.EnemiesNear >= 3),    // no target
        Spell.OnSelf<FrostArmor>().When((fighter, unit) => fighter.EnemiesNear >= 2),   // on itself
        Spell.Ally<HolyLight>().When((fighter, unit) => unit.Life < unit.MaxLife / 2),  // a hurt ally
        Spell.At<Blizzard>(),                                                           // at its target's place
    },
    PullBack = { Below = 0.25f },
});
```

`StormBolt` and the others are ability classes, the game's or your own. An ability with no class is named by its id and its order: `Spell.On(ObjectTypes.FourCC("AHtb"), "thunderbolt")`.

`When` adds a condition. Its `unit` is the target for `On` and `At`, the ally for `Ally`, and the unit itself for `Self` and `OnSelf`. Every `When` added must hold.

- A lane walker thinks every 0.25 seconds with full control. Its tree pulls back while it should, else fights while it meets an enemy, else walks its route.
- It meets a living enemy its owner sees, structures too, within its meet range, and one that damaged it in the last 3 seconds however far. It keeps the spot where it first found a target, and an enemy farther than `Leash` (2,100 unless set) from it is not fought.
- An enemy it cannot attack is set aside for 3 seconds, and the next best is fought at once.
- `Fights = u => ...` keeps it to a set of units. The default leaves out Neutral Passive's units, such as a gold mine or a shop.
- It walks its route with `move`, which never fights on the way, and takes the route up at the end of the stretch between two points nearest it.

For a brain of your own, the fighter and tree nodes the walker is built of are `Fight(fighter)`, `PullBack(fighter)`, and `WalkLane(fighter)`.

## Squads

A `Squad`, in `Moonwell.AI`, is units that stand and march together. Each gets a spot of its own around a place, and on a march they keep together on the way.

```csharp
var squad = new Squad(footman, knight, priest) { Fits = Terrain.IsWalkable }; // Moonwell.Terrain
squad.Stand(x, y);                  // each straight to its own spot around (x, y)
squad.March(x, y);                  // together, straight there
squad.March(knight.FindPath(x, y)); // together, along a route
Every(0.25f, () => squad.Order());  // gives the orders that are due; Order(Orders.Attack) attack-moves
if (squad.Arrived) { /* all in their spots */ }
```

- A squad gives no orders by itself. Call `squad.Order()` about every 0.25 seconds, from a timer or from the `Think` of the brain that commands them all, or put `KeepPlace(squad)` in the tree of each member's own brain.
- The spots are the place itself, then rings around it, `Spacing` apart (176 unless set). On a march the faster members have the spots in front, so none stands waiting in a slower one's way.
- `Fits` says where a unit can walk, so no spot is beyond a wall or a cliff.
- On a march each member walks to its spot around a point ahead of the squad. The point moves on by `Step` (400 unless set) once the member farthest from its spot is within half of it, so the fast wait for the slow. Move speeds are not changed.
- A squad never waits for good: once the farthest member has come no nearer for 3 seconds, the point moves on all the same. The dead, the rooted, and those in a transport are not waited for. `Remove(unit)` leaves one behind at once, and `Add(unit)` gives a new member the first free spot.
- A straight march goes to its place as if nothing were in the way, so give it a route round walls and cliffs.

## Things to know

- In a development build, the debug mode shows what a brain thinks. Select a unit, a player, or the game holding a brain, and the panel shows each of its brains, its tree, and its facts.
- A fast simulation shows a squad's spots, pace, and orders, but not crowding, because its units have no collision. See [Simulated tests](/moonwell/simulation/).
