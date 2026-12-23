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

Typical local work includes local UI presentation, camera reads, and immediate reads of player files. A frame's `Visible` and a label's `Text` can be set there to change what one player sees. Create game objects and change shared state outside this block. Moonwell and its packages mark which members may be called inside it.

### Local attributes

- `[MachineLocal]` marks a method whose body runs on one machine. Call it inside `Local.For` or from another machine-local method. Fields and auto-properties can also carry the attribute for machine-local data.
- `[LocalSafe]` marks an API that can be used from a local block. Library code uses it to describe a callable method, constructor, property accessor, or class to the analyzer.
- `[SyncUnchecked]` suppresses synchronization diagnostics in the marked body, with the analyzer's documented exceptions. `Local.For` still analyzes calls it can follow. An intentional local exception belongs on the local lambda itself. Review `build\silenced.txt` for suppressions found in a build.

## Compile-time rules

| Rule | What Moonwell checks |
| --- | --- |
| `MW0001` | Game changes or APIs without a local-safe contract inside `Local.For`. |
| `MW0002` | Machine-local reads outside local code. These include localized names, the local clock, icons, and what the game keeps for each graphics mode, such as a unit type's own scale. |
| `MW0003` | `Natives.GetHandleId`. Use the object or handle itself as a key where appropriate. |
| `MW0005` | Number types the game cannot carry: `long`, `ulong`, `uint`, `double`, and `decimal`. Use `int`, `float`, and `MathF`. |
| `MW0006` | Blizzard helpers that change game state within their own local-player blocks. |
| `MW0038` | An unseeded `new Random()`. Use `Game.Random` or a `Dice` with a shared seed. |
| `MW0039` | Work whose safety cannot be checked inside `Local.For`, such as a delegate the analyzer cannot follow or a library API without a local contract. Write the lambda in place, or mark the library's method. |
| `MW0040` | A machine-local body used where Moonwell executes it on every machine. |
| `MW0048` | A local block changing shared map state. This includes many writes to captured variables or collections. |

Development builds can also report some local game changes at runtime. A report does not undo the operation. See [Diagnostics & Errors](/moonwell/reference/diagnostics/) for the full rule list.

### Deterministic iteration

Every `Dictionary` and `HashSet` lists its entries in the order they were added, on every machine and in a .NET test. A loop over one is safe in synchronized code.

- The place of a removed entry goes to the next new one. Use a `List` or a `Queue` when the order of arrival matters after removals.
- `Remove`, `Clear`, and a new value for a key that is there are fine during a `foreach` over the collection. Adding a key throws, as in .NET.

## Sharing a machine-local value

Use a scope's `Share(player, read, arrived)` to move an allowed value from one machine to all clients. The read function runs only on the chosen player's machine. The arrival function runs in synchronized code. A scope's `ReadFile` similarly reads a player's file and supplies the result to all clients. `Share` takes a string, an `int`, a `float`, or a `bool`.

```csharp
Game.Instance.Share(player, () => RealTime.LocalNow.Hour, hour =>
{
    Game.Print("Player's local hour: " + hour);
});
```

See [Data files and JSON](/moonwell/data-files/#files) for file paths, encrypted files, and replay behavior.
