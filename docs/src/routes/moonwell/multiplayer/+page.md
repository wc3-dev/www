---
title: Multiplayer
description: Keep Moonwell's game state synchronized and use Local.For for machine-local work.
---

Moonwell runs the map script on every participating machine. Keep gameplay decisions, spawned objects, timers, and gameplay state in synchronized code.

## Machine-local code with Local.For

Use `Local.For(player, action)` for work unique to one player's machine. For example, localized names may differ between players, so read and display a unit's localized name inside the same block.

```csharp
Local.For(unit.Owner, () => unit.Owner.Print("Selected: " + unit.Name));
```

Typical local work includes local UI presentation, camera reads, and immediate reads of player files. Create game objects and change shared state outside this block. Moonwell and its packages mark which members may be called inside it.

### Local attributes

- `[MachineLocal]` marks a method whose body runs on one machine. Call it inside `Local.For` or from another machine-local method. Fields and auto-properties can also carry the attribute for machine-local data.
- `[LocalSafe]` marks an API that can be used from a local block. Library code uses it to describe a callable method, constructor, property accessor, or class to the analyzer.
- `[SyncUnchecked]` suppresses synchronization diagnostics in the marked body, with the analyzer's documented exceptions. `Local.For` still analyzes calls it can follow. An intentional local exception belongs on the local lambda itself. Review `build\silenced.txt` for suppressions found in a build.

## Compile-time rules

| Rule | What Moonwell checks |
| --- | --- |
| `MW0001` | Game changes or APIs without a local-safe contract inside `Local.For`. |
| `MW0002` | Machine-local reads outside local code, including localized names and the local clock. |
| `MW0003` | `Natives.GetHandleId`. Use the object or handle itself as a key where appropriate. |
| `MW0004` | Iterating a `HashSet`, whose order may differ between machines. Use `OrderedSet`. It also covers a `Dictionary` when the map sets `OrderedDictionaries = false`. |
| `MW0005` | Number types the game cannot carry: `long`, `ulong`, `uint`, `double`, and `decimal`. Use `int`, `float`, and `MathF`. |
| `MW0006` | Blizzard helpers that change game state within their own local-player blocks. |
| `MW0038` | An unseeded `new Random()`. Use `Game.Random` or a `Dice` with a shared seed. |
| `MW0039` | Work whose safety cannot be checked inside `Local.For`, such as a delegate the analyzer cannot follow or a library API without a local contract. Write the lambda in place, or mark the library's method. |
| `MW0040` | A machine-local body used where Moonwell executes it on every machine. |
| `MW0048` | A local block changing shared map state. This includes many writes to captured variables or collections. |

Development builds can also report some local game changes at runtime. A report does not undo the operation. See [Diagnostics & Errors](/moonwell/reference/diagnostics/) for the full rule list.

### Deterministic iteration

A `Dictionary` lists its entries in the order they were added, as it does in .NET. A map can turn that off with `OrderedDictionaries = false` in its `Map` class. A `HashSet` has no fixed order.

`OrderedMap` and `OrderedSet` always iterate in insertion order. If you need to change a set during a loop, iterate its `Snapshot()`. For maps, `KeyAt` and `ValueAt` let you traverse by index.

## Sharing a machine-local value

Use a scope's `Share(player, read, arrived)` to move an allowed value from one machine to all clients. The read function runs only on the chosen player's machine. The arrival function runs in synchronized code. A scope's `ReadFile` similarly reads a player's file and supplies the result to all clients. `Share` takes a string, an `int`, a `float`, or a `bool`.

```csharp
Game.Instance.Share(player, () => RealTime.LocalNow.Hour, hour =>
{
    Game.Print("Player's local hour: " + hour);
});
```

See the [Moonwell guide to files and sharing](https://github.com/wc3-dev/moonwell/blob/v0.67.0/docs/guide/multiplayer.md#files-and-sharing) for file paths, replay behavior, and save data.
