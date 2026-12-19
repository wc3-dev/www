---
title: Diagnostics & Errors
description: The Moonwell analyzer rules, build validations, runtime logs, and debug diagnostics.
---

The Moonwell analyzer runs during the C# build. It checks synchronized and machine-local code, object declarations, reaction hooks, and C# constructs that cannot be carried into Warcraft III's Lua runtime.

## Analyzer rules

The table follows Moonwell 0.67.0. The examples marked **Rejected** illustrate the corresponding diagnostic. MW0055 and MW0068 are warnings. The other rules are errors. In the examples `p` is a player and `u` is a unit.

| Rule | Title | Rejected | Write instead |
| --- | --- | --- | --- |
| MW0001 | [Changes the game inside Local.For](/moonwell/multiplayer/#compile-time-rules) | `Local.For(p, () => u.Kill());` | `u.Kill();`, outside the block |
| MW0002 | [Machine-local value outside Local.For](/moonwell/multiplayer/#compile-time-rules) | `var me = Natives.GetLocalPlayer();` | `Local.For(p, () => Game.Print(u.Name));`, reading it inside the block |
| MW0003 | [GetHandleId](/moonwell/multiplayer/#compile-time-rules) | `var id = Natives.GetHandleId(u.Handle);` | `var hits = new OrderedMap<Unit, int>();`, keyed by the object itself |
| MW0004 | [Loop over a Dictionary or HashSet](/moonwell/multiplayer/#compile-time-rules) | `foreach (var unit in new HashSet<Unit>()) { }` | `foreach (var unit in new OrderedSet<Unit>()) { }` |
| MW0005 | [Number type the game cannot carry](/moonwell/multiplayer/#compile-time-rules) | `long total = 0;` | `int total = 0;` |
| MW0006 | [Desyncs wherever it runs](/moonwell/multiplayer/#compile-time-rules) | `Natives.SelectGroupForPlayerBJ(Natives.CreateGroup(), p.Handle);` | `p.Select(u);` |
| MW0008 | [using static Moonwell.Natives](https://github.com/wc3-dev/moonwell/blob/v0.67.0/docs/guide/build.md#the-build) | `using static Moonwell.Natives;` | `var x = Natives.GetUnitX(u.Handle);` |
| MW0009 | [Value World Editor does not allow](https://github.com/wc3-dev/moonwell/blob/v0.67.0/docs/guide/objects.md#objects) | `[ObjectId("h001")] public sealed class Giant : Human.Units.Footman { public Giant() { Default.MaxLife = 600000; } }` | `[ObjectId("h001")] public sealed class Giant : Human.Units.Footman { public Giant() { Default.MaxLife = 6000; } }` |
| MW0010 | [Name of a Moonwell.Objects enum](https://github.com/wc3-dev/moonwell/blob/v0.67.0/docs/guide/objects.md#objects) | `var text = ArmorType.Metal.ToString();` | `var text = ((int)ArmorType.Metal).ToString();` |
| MW0011 | [Choice enum moved to namespace Moonwell](https://github.com/wc3-dev/moonwell/blob/v0.67.0/docs/guide/objects.md#objects) | `var type = Moonwell.Objects.AttackType.Magic;` | `var type = AttackType.Magic;` |
| MW0012 | [The game in a declared class's constructor](/moonwell/objects/#rules-for-object-constructors) | `[ObjectId("H001")] public sealed class Champion : Human.Units.Paladin { public Champion() { MaxLife += 200; } }` | `[ObjectId("H001")] public sealed class Champion : Human.Units.Paladin { public Champion() { Default.MaxLife += 200; } }` |
| MW0013 | [A declared object without its id](https://github.com/wc3-dev/moonwell/blob/v0.67.0/docs/guide/objects.md#objects) | `public sealed class Giant : Human.Units.Footman { }` | `[ObjectId("h001")] public sealed class Giant : Human.Units.Footman { }` |
| MW0014 | [An object id the game cannot take](https://github.com/wc3-dev/moonwell/blob/v0.67.0/docs/guide/objects.md#objects) | `[ObjectId("H001")] public sealed class Giant : Human.Units.Footman { }` | `[ObjectId("h001")] public sealed class Giant : Human.Units.Footman { }`: a hero's id starts with an upper-case letter, another unit's with a lower-case one |
| MW0023 | [Declaration CSharp.lua writes wrong](/moonwell/csharp-in-the-game/) | `public interface IKind { static abstract int Size { get; } }` | `public interface IKind { int Size { get; } }` |
| MW0025 | [ref return, ref local of a call, or ref reassignment](/moonwell/csharp-in-the-game/) | `int x = 1, y = 2; ref int r = ref x; r = ref y;` | `int x = 1, y = 2; ref int r = ref x; ref int s = ref y;`, a new ref local |
| MW0028 | [char or enum turned into an object](/moonwell/csharp-in-the-game/) | `object day = DayOfWeek.Monday;` | `string day = DayOfWeek.Monday.ToString();` |
| MW0030 | [Library member the game's Lua does not have](/moonwell/csharp-in-the-game/) | `var n = int.Clamp(5, 0, 3);` | `var n = Math.Clamp(5, 0, 3);` |
| MW0032 | [Enum shown as text](/moonwell/csharp-in-the-game/) | `var day = Enum.Parse(typeof(DayOfWeek), "Monday");` | `var day = Enum.Parse<DayOfWeek>("Monday");` |
| MW0035 | [Type check of a handle](/moonwell/csharp-in-the-game/) | `object data = u.Handle; var known = data is unit;` | `object data = u.Handle; var handle = (unit)data;` |
| MW0036 | [Reaction a package never calls](/moonwell/damage/) | `public class Guard : Unit, IDamageTarget { void OnTaken(Hit hit) { } }` | `public class Guard : Unit, IDamageTarget { public void OnTaken(Hit hit) { } }` |
| MW0038 | [Random without a seed](/moonwell/multiplayer/#compile-time-rules) | `var roll = new Random().Next(1, 7);` | `var roll = Game.Random.Int(1, 6);` |
| MW0039 | [Code inside Local.For the analyzer cannot follow](/moonwell/multiplayer/#compile-time-rules) | `var draws = new List<Action>(); Local.For(p, draws[0]);` | `Local.For(p, () => Game.Print(u.Name));`, the lambda in place |
| MW0040 | [Code of one machine where it runs on every machine](/moonwell/multiplayer/#compile-time-rules) | `public sealed class Hud : GameComponent { [MachineLocal] public override void OnGameStart() { } }` | `public sealed class Hud : GameComponent { public override void OnGameStart() { } }`, with the machine-local code in `Local.For` |
| MW0041 | [Reaction that never runs](/moonwell/components-and-reactions/#reactions) | `public class Rules : GameComponent { public void OnGameStart() { } }` | `public class Rules : GameComponent { public override void OnGameStart() { } }` |
| MW0042 | [NaN or infinity, which the game's Lua does not have](/moonwell/csharp-in-the-game/) | `var limit = float.PositiveInfinity;` | `var limit = float.MaxValue;` |
| MW0043 | [A player where a scope goes](https://github.com/wc3-dev/moonwell/blob/v0.67.0/docs/guide/components.md#components-and-reactions) | `Screen.Add(new Panel(), p);` | `Screen.Add(new Panel(), Game.Instance, shownTo: p);` |
| MW0044 | [A name the game's Lua takes for another](/moonwell/csharp-in-the-game/) | `namespace Rect { public static class Code { } }` | `namespace MyMap.Rect { public static class Code { } }` |
| MW0045 | [A member only the build's code calls](https://github.com/wc3-dev/moonwell/blob/v0.67.0/docs/guide/build.md#the-build) | `DamageSystem.Install();` | nothing: the code the build writes makes these calls |
| MW0046 | [new of a class whose objects the game has](https://github.com/wc3-dev/moonwell/blob/v0.67.0/docs/guide/objects.md#objects) | `var guard = new Unit();` | `[ObjectId("h001")] public class Guard : Human.Units.Footman { } public static class Code { public static Unit Run(Player p) => Unit.Create<Guard>(p, 0f, 0f, Game.Instance); }` |
| MW0047 | [Reaction called by hand](/moonwell/components-and-reactions/#reactions) | `public sealed class Rules : GameComponent { public override void OnGameStart() { } public void Again() { OnGameStart(); } }` | `public sealed class Rules : GameComponent { public override void OnGameStart() { Begin(); } public void Again() { Begin(); } private void Begin() { } }` |
| MW0048 | [Shared value changed inside Local.For](/moonwell/multiplayer/#compile-time-rules) | `var seen = new List<Unit>(); Local.For(p, () => seen.Add(u));` | `var seen = new List<Unit>(); seen.Add(u);`, outside the block |
| MW0049 | [Set with a value its field does not hold](/moonwell/reference/objects-and-natives/#field-apis) | `[ObjectId("h001")] public sealed class Giant : Human.Units.Footman { public Giant() { Default.Set("ua1b", 1.5f); } }` | `[ObjectId("h001")] public sealed class Giant : Human.Units.Footman { public Giant() { Default.Set("ua1b", 15); } }` |
| MW0050 | [Damage without this in a unit class](/moonwell/damage/) | `[ObjectId("h001")] public sealed class Giant : Human.Units.Footman { public void Hit(Unit target) { Damage(target, 10f); } }` | `[ObjectId("h001")] public sealed class Giant : Human.Units.Footman { public void Hit(Unit target) { this.Damage(target, 10f); } }` |
| MW0051 | [A buff a spell lists](/moonwell/abilities-buffs-and-timers/#buffs) | `[ObjectId("A010")] public sealed class FrostBolt : Human.Abilities.StormBolt { public FrostBolt() { Default.Buffs.Set<Frozen>(); } } [ObjectId("B010", Carrier = "A011")] public sealed class Frozen : Other.Buffs.StunnedBPSE { public Frozen() { Duration = 5f; } }` | `[ObjectId("A010")] public sealed class FrostBolt : Human.Abilities.StormBolt { public FrostBolt() { Default.Buffs.Set<Frozen>(); } } [ObjectId("B010", Carrier = "A011")] public sealed class Frozen : Other.Buffs.StunnedBPSE { }` |
| MW0052 | [A save the build cannot write](https://github.com/wc3-dev/moonwell/blob/v0.67.0/docs/guide/multiplayer.md#saves) | `public sealed class RpgSave : SaveGame { [Saved(1)] public int Gold; [Saved(1)] public int Level; }` | `public sealed class RpgSave : SaveGame { [Saved(1)] public int Gold; [Saved(2)] public int Level; }` |
| MW0054 | [A set on a default outside a constructor](/moonwell/objects/#rules-for-object-constructors) | `[ObjectId("h001")] public class Guard : Human.Units.Footman { } public static class Code { public static void Run() { StandardUnit.DefaultOf<Guard>().MaxLife = 500; } }` | `[ObjectId("h001")] public class Guard : Human.Units.Footman { public Guard() { Default.MaxLife = 500; } }` |
| MW0055 (warning) | [Remove\<T>() when an item is dropped](/moonwell/components-and-reactions/#component-lifecycle-hooks) | `public sealed class Haste : UnitComponent { } public sealed class Boots : Item { public override void OnPickedUp(Unit carrierUnit) { carrierUnit.Add(new Haste()); } public override void OnDropped(Unit carrierUnit) { carrierUnit.Remove<Haste>(); } }` | `public sealed class Haste : UnitComponent { } public sealed class Boots : Item { public override void OnPickedUp(Unit carrierUnit) { carrierUnit.Add(new Haste(), heldBy: Carry); } }` |
| MW0056 | [A dictionary keyed by a class with static setup](/moonwell/csharp-in-the-game/) | `public sealed class Wave { public static readonly List<Wave> All = new(); } public static class Code { public static readonly Dictionary<Wave, int> Spawned = new(); }` | `public sealed class Wave { public static readonly List<Wave> All = new(); } public static class Code { public static readonly OrderedSet<Wave> Spawned = new(); }` |
| MW0057 | [A native the game crashes on, given one of its Strings or Textures](/moonwell/frames/#the-games-own-interface) | `Natives.BlzFrameSetVisible(Natives.BlzGetFrameByName("SimpleNameValue", 0), false);` | `var name = Natives.BlzGetFrameByName("SimpleNameValue", 0); Natives.BlzFrameClearAllPoints(name); Natives.BlzFrameSetAbsPoint(name, Natives.FRAMEPOINT_CENTER, -1f, -1f);`, moved off the screen |
| MW0058 | [Build code and game code named across the line between them](/moonwell/build-time/#build-code-and-game-code-are-kept-apart) | `public static class Start { public static Moonwell.BuildTime.MapReader? Map; }` | a value build code gives with `Give("Trees", value)`, which game code reads as `Data.Trees` |
| MW0060 | [A struct's value set where its field is declared, or its constructor without parameters](/moonwell/csharp-in-the-game/) | `public struct Spot { public int X = 5; public Spot(int x) { X = x; } }` | `public struct Spot { public int X; public Spot(int x) { X = x; } }` |
| MW0061 | [A char from 0x80 up](/moonwell/csharp-in-the-game/) | `var parts = "a→b".Split('→');` | `var parts = "a→b".Split("→");` |
| MW0062 | [A block comment CSharp.lua writes as Lua](/moonwell/csharp-in-the-game/) | `/* t[[1]] */ var n = 1;` | `/* t[ [1] ] */ var n = 1;` |
| MW0063 | [A generic type's private static member named through other type arguments](/moonwell/csharp-in-the-game/) | `public class Pool<T> { static int count; public static int Shared() => Pool<int>.count; }` | `public class Pool<T> { internal static int count; public static int Shared() => Pool<int>.count; }` |
| MW0064 | [An enum or char made into text through a generic type parameter](/moonwell/csharp-in-the-game/) | `public static class Shown { public static string Show<T>(T v) => "v=" + v; public static string Day() => Show(DayOfWeek.Monday); }` | `public static class Shown { public static string Show<T>(T v) => "v=" + v; public static string Day() => Show(DayOfWeek.Monday.ToString()); }` |
| MW0065 | [An interpolated string that reads the StringBuilder it is appended to](/moonwell/csharp-in-the-game/) | `var sb = new System.Text.StringBuilder("ab"); sb.Append($"[{sb.Length}]");` | `var sb = new System.Text.StringBuilder("ab"); var length = sb.Length; sb.Append($"[{length}]");` |
| MW0067 | [ObjectTypes.IdOf\<T>() while the game makes the map](/moonwell/project-and-editor/#map-settings) | `public sealed class Blink : Ability { } public sealed class Settings : Moonwell.Map { static readonly int BlinkId = ObjectTypes.IdOf<Blink>(); }` | `public sealed class Blink : Ability { } public sealed class Settings : Moonwell.Map { public static int BlinkId => ObjectTypes.IdOf<Blink>(); }`, read in `OnGameStart` or later |
| MW0068 (warning) | [Return to Game in the F10 menu disabled](/moonwell/frames/#the-games-own-interface) | `p.GameUi().Menu.Return.Enabled = false;` | `p.GameUi().Menu.Return.Visible = false;`, which leaves Esc working |
| MW0069 | [A static written and read in declared classes' constructors](https://github.com/wc3-dev/moonwell/blob/v0.67.0/docs/guide/objects.md#objects) | `[ObjectId("h001")] public sealed class Blink : Human.Units.Footman { public static int Count; public Blink() { Count++; Default.Name = "Blink " + Count; } }` | `[ObjectId("h001")] public sealed class Blink : Human.Units.Footman { public static int Count; public Blink() { Default.Name = "Blink"; } protected override void OnCreated() { Count++; } }`, in the game |
| MW0070 | [A declared class's constructor that reaches the game](https://github.com/wc3-dev/moonwell/blob/v0.67.0/docs/guide/objects.md#objects) | `[ObjectId("h001")] public sealed class Blink : Human.Units.Footman { public Blink() { Natives.CreateTimer(); } }` | `[ObjectId("h001")] public sealed class Blink : Human.Units.Footman { protected override void OnCreated() { Natives.CreateTimer(); } }`, in the game |

For more context on a diagnostic, see the [upstream analyzer rules](https://github.com/wc3-dev/moonwell/blob/v0.67.0/docs/guide/rules.md#the-analyzers-rules).

## Build errors and warnings

The build reports C# and Lua errors with their C# source file and line when available. It also checks issues that require the project and source map together, such as missing map files, conflicting object IDs, out-of-range fields, invalid tooltip references, and Lua that fails to load.

Command-card clashes and unused declared objects can produce warnings. Address them when accidental. Where intentional, `[AllowClash]` and `[AllowUnused]` document the exception on the affected class.

Moonwell reports analyzer suppressions and records them in `build\silenced.txt` when applicable. This includes `[SyncUnchecked]`, `[SuppressMessage]`, relevant pragmas, `NoWarn`, and analyzer configuration. See [Multiplayer](/moonwell/multiplayer/) for local-code attributes.

## Runtime errors

Errors from reactions and timer callbacks include the failing hook and C# source location. The full message goes to `Documents\Warcraft III\CustomMapData\Moonwell\log.txt`. A release build omits the exception message from the on-screen report.

Development builds also have a loop guard for project code. It reports a loop that passes 10,000,000 iterations within one game instant and stops it at its line. Break large batches of work into smaller steps across timers. They also report likely leaks: a scope that holds 500 things it has not ended, and ended objects that code still holds. Set `ScopeLeakBudget` in the map class when a scope holds more on purpose.

If a built map starts and does nothing, read the log. An error in the map class's constructor is written there.

For the debug panel and commands, see [Debug mode](https://github.com/wc3-dev/moonwell/blob/v0.67.0/docs/guide/build.md#debug-mode).
