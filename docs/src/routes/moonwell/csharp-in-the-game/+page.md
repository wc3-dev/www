---
title: C# in the game
description: What C# the game's Lua cannot run, which analyzer rule rejects it, what to write instead, and the forms the build cannot catch.
---

## Why some C# is rejected

Moonwell turns your C# into Lua with CSharp.lua, and the game runs the Lua. A few C# forms stop the compiler, write Lua that does something else, or call a library function the Lua core does not have. The analyzer rejects most of them as errors with their line, so the map does not build and then fail on the screen. See [Diagnostics & Errors](/moonwell/reference/diagnostics/) for every rule.

`[SyncUnchecked]` does not silence these rules, `decimal` included, because the Lua cannot run them anywhere. A `#pragma warning disable` does, and the map then fails in the game. The build's list of what is turned off names it.

Most of the language works: classes, structs, records, primary constructors, interfaces and default methods, generics with constraints, delegates, events, `switch` statements and expressions, patterns, tuples, ranges and indexes, `??`, `?.`, collection expressions, `foreach` over every collection, `yield`, lambdas and closures, `ref`, `out`, and `in` parameters, `params`, `checked`, `lock`, string interpolation, `List`, `Dictionary`, `HashSet`, `Queue`, `Stack`, arrays, and most of LINQ.

## What the analyzer rejects

| Rule | Rejects | Write instead |
| --- | --- | --- |
| MW0005 | `decimal`, and `long`, `ulong`, `uint`, and `double` (see [Multiplayer](/moonwell/multiplayer/)). | `int` or `float` |
| MW0023 | `static abstract`. One class implementing `IG<int>` and `IG<string>`. | A method. An ordinary class. |
| MW0025 | A `ref` return, and a ref reassignment `r = ref other`. | A ref local of the element itself (`ref int r = ref a[i]` works), or a new ref local. |
| MW0028 | A `char` or an enum turned into an `object`, `Enum`, or `IComparable`: `object o = Color.Green`, a `List<object>` of them, `Enum.GetValues(typeof(Color))`, `green.Equals(5)`. In the game it is only its number. | `.ToString()` for its text, `(int)` for its number, `Enum.GetValues<Color>()`. `"a" + green`, `$"{green}"`, and `string.Join` show the name. |
| MW0030 | A library member the Lua core lacks: threads (`Task`, `await`, `Thread`), what is random on each machine (`Guid`, `Random.Shared`), reflection, everything in `System.IO`, `DateTime` and `TimeSpan`, `string.Normalize`, and half a surrogate pair. | `PlayerFile` for a player's own file, a file in `data\` for what the map ships with, `After`, `Every`, or `Run` to wait, and the game's own random numbers. |
| MW0032 | `Enum.Parse(typeof(Color), text)`, which gives the number. | `Enum.Parse<Color>(text)` |
| MW0035 | `data as unit`, `data is unit`, and `case unit u` from an `object`, a `widget`, or a `T`. A game handle fails every check for its type. | A cast (`(unit)data` works), or a field or variable of the handle's type. |
| MW0042 | `float.NaN` (1 in the game), `IsNaN` (never true), `PositiveInfinity`, `NegativeInfinity`, `IsInfinity`, and `IsFinite` (`1 / 0` is 2^127 there). | A `bool` or a `float?` for no value, `float.MaxValue` for no limit, and a test before dividing. |
| MW0056 | `new Dictionary<Quest, int>()` where `Quest` is a class of the map's with static setup. The setup runs while the script loads, and the map can stop there with nothing on the screen. | The static field in another class, or set on first use, or another key. A `HashSet` or an `OrderedSet` is fine. |
| MW0060 | A struct's field or auto-property given a value where it is declared (`public int X = 5;`), and a struct's constructor without parameters. In the game's Lua every `S` has the value. | Set the values in a constructor that takes parameters, or use a class. A `record struct S(int X, int Y)` is fine. |
| MW0061 | A `char` from 0x80 up written as a constant: `'é'`, `(char)233`. The Lua's text is bytes, so it is made into text as a wrong byte, and `Split('é')` never matches. | A string: `text.Split("é")`, `text.Contains("é")`, `sb.Append("é")`. A `char` read from a string is fine. |
| MW0062 | A `/* */` comment whose first `[` opens a Lua long bracket closed later in it: `/* t[[1]] */`. CSharp.lua writes what stands between the brackets into the script as Lua. | A `//` comment, or the brackets parted. |
| MW0063 | A private static member of a generic type named through the type with other type arguments than its own, inside it: `Pool<int>.count` in `Pool<T>`. | Make the member `internal`. |
| MW0064 | An enum or `char` given to a type parameter of a generic method of the map's own whose code makes it into text. There it shows its number. | Give the text: `Show(Color.Green.ToString())`. |
| MW0065 | An interpolated string given to a `StringBuilder`'s `Append` that reads that builder after other text: `sb.Append($"[{sb.Length}]")`. | Read the builder into a local before the call. |

Names are a rule too (MW0044). In the game's Lua a namespace's first name and a type in no namespace are globals, beside the natives. So the analyzer rejects `namespace Rect`, a type in no namespace named like a native, and a type with the full name of one of Moonwell's, such as `Moonwell.Hero`. A type in a namespace passes, so `MyMap.Rect` is fine. A native is written `_G.Cos(x)`, so a method, local, or parameter called `Cos` takes nothing's place.

## What the analyzer does not see

These build and then go wrong in the game.

| Form | In the game | Write instead |
| --- | --- | --- |
| `Length`, an index (`text[i]`), `IndexOf`, `Substring`, `PadLeft`, `Take`, `Reverse`, `foreach`, and `ToCharArray` on text holding a letter from 0x80 up (`"café"`). | They count and cut bytes: `"café".Length` is 5, and `"åäö".Substring(0, 1)` is half of å. | Keep such text whole (show it, join it, compare it whole), work on ASCII text, or cut it at whole letters with code of your own that reads UTF-8. |
| `ToUpper`, `ToLower`, and a comparison that ignores case on such text. | Since 0.67.0 they map the letters of the Basic Multilingual Plane as .NET's invariant culture does: `"ä".ToUpper()` is `"Ä"`. Ignoring case, `IndexOf` and `Replace` do not find a letter whose case has another length in bytes, and the order of a culture compare is by bytes. | Write them as on .NET. Compare the rest whole. |
| A `char` from 0x80 to 0xFF made from a number while the game runs (`(char)n`) and then made into text. | One byte that is no letter. | A string. |
| `==` or `!=` on two numbers, bools, chars, or strings held as `object`. | Compares the values: two equal ones are equal, where .NET compares the references. | `Equals`, or the typed values compared. |
| `int.MinValue / -1` where the dividend is nullable or the `-1` is held in a variable. | Gives a number where .NET throws. | A test for `-1` before dividing. |
| A `double` of 1e15 or more, or of more than 14 digits (`0.1 + 0.2`), or a `float` of 1e9 or more, made into text. | The double has Lua's 14 digits, so `0.1 + 0.2` is `0.3`, where .NET writes `0.30000000000000004`. | `ToString("F2")` and the like, or numbers in range. |
| The `P` format: `0.256f.ToString("P1")`. | `25.6%`, where .NET gives `25.6 %`. | `(x * 100).ToString("F1") + " %"` |

Floating-point numbers are the game's own, and a few rules follow from that:

- A float that should be whole can land just under it, and a cast truncates: `(int)(count * 0.7f)` with `count` at 10 is 6. Round first: `(int)MathF.Round(count * 0.7f)`.
- A loop on a float can run once more: `for (var t = 0f; t < 1f; t += 0.1f)` runs 11 times. Count in an `int` and work out `t = i * 0.1f`.
- Added-up floats run low. A clock adding 0.03 each tick is 15 seconds short after an hour. Count ticks in an `int` and multiply.
- The game's `+` and `*` on floats round toward zero where .NET rounds to the nearest, so a test on .NET can give a sum that differs from the game's in its last digits. Compare floats with a margin, not with `==`.
- `MathF.Sqrt` is up to 2 parts in 100,000 high. Use `Maths.Sqrt`, `Length`, and `DistanceTo` from [Maths](/moonwell/maths/).

## Things to know

- The rules come from about 770 checks in 60 programs, run on .NET and in Lua with what they printed compared.
- A form the table lists as not seen by the analyzer stays your care: test it in the game, not only in a simulation. See [Simulated tests](/moonwell/simulation/).

[C# the game's Lua cannot run in the Moonwell guide](https://github.com/wc3-dev/moonwell/blob/v0.67.0/docs/guide/old-maps.md#c-the-games-lua-cannot-run)
