---
title: CLI & Build
description: Moonwell CLI commands, build inputs and outputs, launch options, and runtime logs.
---

`Moonwell.Cli` is installed as the `moonwell` .NET tool. On a terminal, running `moonwell` on its own opens the command picker. `moonwell --version` prints the installed version.

## Commands and options

| Command | What it does |
| --- | --- |
| `moonwell new <name>` | Creates a map project, including its C# and World Editor source. |
| `moonwell build [folder] [--release] [--verbose]` | Builds the staged map and playable archive. |
| `moonwell run [folder] [--release] [--verbose] [--game <exe>]` | Builds and launches Warcraft III with the resulting archive. |
| `moonwell watch [folder] [--release] [--verbose] [--run] [--game <exe>]` | Builds initially and rebuilds on project changes until Ctrl+C. With `--run`, closes the game process it previously started before each rebuild and launches again after success. |
| `moonwell import <map> <name>` | Creates a new project from an existing map. |
| `moonwell import <map> --terrain [folder] [--doodads] [--write]` | Previews importing another map's terrain. `--doodads` includes doodads. `--write` applies the import. |
| `moonwell objects [folder] [--to-map]` | Lists declared object classes and their IDs. `--to-map` builds and writes object files and assets back into the World Editor source folder. |
| `moonwell clean [folder]` | Deletes the project's generated `build/` folder. |
| `moonwell mdx <model> [--mode sd\|hd\|de] [--game <folder>]` | Inspects a model and its dependencies. The default lookup mode is `hd`. |
| `moonwell game find <path> [--mode sd\|hd\|de] [--game <folder>]` | Looks up a game file, folder, or wildcard pattern. Default lookup mode is `sd`. |
| `moonwell game extract <path> [--out <path>] [--mode sd\|hd\|de] [--game <folder>]` | Extracts game files, to the current directory by default. Default lookup mode is `sd`. |

A project `[folder]` defaults to the current directory. You can also give the `.csproj` path directly. `--verbose` shows the full build log.

Set `MOONWELL_WAR3` to your Warcraft III **install folder** if the game is outside its usual location. The meaning of `--game` depends on the command. For `run` and `watch --run` it names the **executable** to launch. For `mdx` and `game` commands it names the **install folder** to search.

When launching the built map, the CLI passes:

```text
-launch -nowfpause -windowmode windowedfullscreen -loadfile "<full-path-to-build\Name.w3x>"
```

The CLI rejects an archive path longer than 173 characters for a launch. Build from a shorter path if you hit this check.

## Exit codes

| Code | Meaning |
| --- | --- |
| `0` | The command succeeded. |
| `1` | The operation failed, such as a build error, a missing game executable, or a game file that could not be found. |
| `2` | The command or arguments were invalid. The CLI prints usage. |

## Build pipeline

1. **Find the project and source map.** The CLI expects one project file in the supplied directory and `map.w3x/war3map.w3i` or `map/war3map.w3i` beside it. Builds of the same project run one at a time.
2. **Generate inputs and compile C#.** The build reads `data/` and runs optional build-time code. The C# build runs the Moonwell analyzer.
3. **Read the map and object classes.** The build evaluates the map settings and object constructors, resolves explicit IDs and replacements, and validates fields and referenced assets.
4. **Compile to Lua.** Moonwell produces the entry point, runtime registrations, and source-location information, then uses CSharp.lua to compile the map and its Moonwell packages. The build checks that Lua can load the generated script.
5. **Pack the map.** The build stages the map under `build\<Name>\` with its script, object files, and assets. It writes the playable `build\<Name>.w3x`.

A regular build writes to `build/`. Use `moonwell objects --to-map` when you intend to write the generated objects and assets back into the source map.

## Development vs. release builds

| Feature | Development | Release with `--release` |
| --- | --- | --- |
| C# configuration | `Debug` | `Release` |
| Lua output | Keeps comments | Strips comments |
| Debug-only checks and loop guard | Enabled | Disabled |
| On-screen runtime errors | Message and C# source location | Source location |
| Runtime log | Full details | Full details |

### Runtime error reporting and log file

Moonwell reports exceptions from reactions and timer callbacks with their C# file and line. Other callbacks can continue. The full error is written to `Documents\Warcraft III\CustomMapData\Moonwell\log.txt` in both configurations. The log retains its last 200 lines. Repeated errors from the same site are reported on the first, tenth, hundredth, and subsequent powers-of-ten occurrences.

Development builds write log lines immediately by default. Release builds write at most once per second by default. A map can set `Game.LogAtOnce` to change this. See [Diagnostics & Errors](/moonwell/reference/diagnostics/).
