---
title: CLI & Build
description: Moonwell CLI commands, build inputs and outputs, launch options, and runtime logs.
---

`Moonwell.Cli` is installed as the `moonwell` .NET tool. On a terminal, running `moonwell` on its own opens the command picker. `moonwell --version` prints the installed version.

## Commands and options

| Command | What it does |
| --- | --- |
| `moonwell new <name>` | Creates a map project, including its C# and World Editor source. |
| `moonwell build [folder]` | Builds the staged map and playable archive. |
| `moonwell run [folder]` | Builds and launches Warcraft III with the resulting archive. |
| `moonwell watch [folder] [--run]` | Builds initially and rebuilds on project changes until Ctrl+C. With `--run`, starts the game after each successful build and closes the one it started before. |
| `moonwell resize [folder] <width> <height>` | Gives the map's ground another size in tiles. |
| `moonwell import <map> <name>` | Creates a new project from an existing map. |
| `moonwell import <map> --terrain [folder]` | Previews importing another map's terrain. `--doodads` includes doodads and destructables, and `--stock` makes custom ones their stock objects. `--area <x>,<y>,<w>x<h>` takes one rectangle and `--to <x>,<y>` says where it goes. `--write` applies the import. |
| `moonwell convert <file or folder> --to <png\|dds\|blp>` | Converts a texture, or every texture in a folder. |
| `moonwell objects [folder] [--to-map]` | Lists declared object classes and their IDs. `--to-map` builds and writes object files and assets back into the World Editor source folder. |
| `moonwell objects show <class or id>` | Prints the values a class of a stock object starts with, under the names a map writes them by. |
| `moonwell objects list --kind <kind>` | Lists the stock objects of one kind, with the values you ask for. |
| `moonwell clean [folder]` | Deletes the project's generated `build/` folder. |
| `moonwell mdx <model>` | Shows the files a model uses, its size, its animations, and the sounds and effects they play. |
| `moonwell game find <path>` | Looks up a game file, folder, or wildcard pattern. |
| `moonwell game extract <path> [--out <path>]` | Extracts game files, to the current directory by default. |
| `moonwell game scripts [--out <folder>]` | Writes the game's `common.j` and `Blizzard.j` where the build reads them. Use it when the build cannot write there itself. |

A project `[folder]` defaults to the current directory. `moonwell <command> --help` lists every option of a command with an example.

### Options for a new project

| Option | What it does |
| --- | --- |
| `--packages <names>` | Turns on the named packages, such as `AI,Kit`, or `all`. |
| `--size <width> <height>` | Sets the ground's size in tiles, 32 to 480 in steps of 32. |
| `--tileset <name>` | Sets the map's base tileset, such as `Ashenvale`. Not with `--melee`. |
| `--melee` | Makes a melee map with four starts. |
| `--namespace <name>` | Sets the namespace of the code. |

### Options for build, run, and watch

| Option | What it does |
| --- | --- |
| `--release` | Makes the release build. |
| `--verbose` | Shows every line of the build. |
| `--out <path>` | Writes the built map to this path. |
| `--check-unused` | Warns for each class of the map that nothing uses, for `build`. |
| `--game <folder>` | Names the game's install folder, for `run` and `watch --run`. It wins over `MOONWELL_WAR3`. |
| `--exe <path>` | Names the game's executable, for `run` and `watch --run`. |
| `--graphics classic\|reforged\|definitive` | Starts the game in this graphics mode, for `run` and `watch --run`. The game keeps the mode as its setting. |

### Game folder and graphics

`--game` is the game's **install folder** on every command that takes it. Set `MOONWELL_WAR3` to the same folder to avoid repeating it.

Every `--graphics` option takes the same three names: `classic`, `reforged` for the Reforged art, and `definitive` for the Definitive Edition's. For `mdx` and the `game` commands it is the art they look files up in. The default is `reforged` for `mdx` and `classic` for `game find` and `game extract`. Add `--strict` to `game find` or `game extract` to refuse a file from another graphics mode.

Before 0.70.0, `--graphics reforged` meant what is now `definitive`, and `hd` meant what is now `reforged`. Update scripts and editor tasks that use either.

### The version a map builds with

A map builds with the version its `Moonwell.*` package references name. When the installed CLI is a newer one, `build`, `run`, `watch`, `clean`, and `objects` pass the command on to the map's version if this machine has it. Otherwise the build stops and names the command that installs it.

## Launching the game

When launching the built map, the CLI passes:

```text
-launch -nowfpause -windowmode windowedfullscreen -loadfile "<full-path-to-build\Name.w3x>"
```

With `--graphics`, it also passes the game's `-hd` option. The CLI rejects an archive path longer than 173 characters for a launch. Build from a shorter path if you hit this check.

The build warns when the installed game is another version than the one Moonwell's natives and standard object values were made from, 3.0.1.24371 for 0.70.1.

## Exit codes

| Code | Meaning |
| --- | --- |
| `0` | The command succeeded. |
| `1` | The operation failed, such as a build error, a missing game executable, or a game file that could not be found. |
| `2` | The command or arguments were invalid. The CLI prints usage. |

## Build pipeline

1. **Find the project and source map.** The CLI expects one project file in the supplied directory and `map.w3x/war3map.w3i` beside it. Builds of the same project run one at a time.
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

Use `Game.Log(text)` to write your own line to the same file. Development builds write log lines immediately by default. Release builds write at most once per second by default. A map can set `Game.LogAtOnce` to change this. See [Diagnostics & Errors](/moonwell/reference/diagnostics/).
