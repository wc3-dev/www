---
title: Project & World Editor
description: How Moonwell projects are laid out and how to edit terrain, placed objects, and assets.
---

## Project layout

A Moonwell project contains a C# project and a Warcraft III map saved as a folder. The `moonwell new` command creates both.

| Path | Purpose |
| --- | --- |
| `MyMap.csproj` | C# project. Its filename determines the name of the built map archive. |
| `Map.cs` | The single concrete `Map` subclass and its settings and starting components. |
| `Start.cs`, `Heroes/` | Example runtime code. Organize your own source by feature. |
| `map.w3x/` | Editable map source. It must contain `war3map.w3i`. |
| `assets/` | Models, textures, icons, sounds, and other custom files. Create it as needed. A folder named `unpacked` inside it stays out of the map. |
| `data/` | CSV and JSON files the build exposes to C# as typed data. |
| `buildtime/` | Optional code that runs during the build. |
| `lua/` | Optional Lua libraries the build links before the map's code. |
| `tests/`, `tools/` | Optional test projects, and programs of your own. The project file leaves both folders out of the map. |
| `build/` | Generated output, including the staged map directory and `build\MyMap.w3x`. Keep it out of version control. |

## Map settings

Derive one class from `Map` and configure it in its constructor. Use a game component's `OnGameStart` for work that needs the running game.

| Setting | What it controls |
| --- | --- |
| `Name`, `Author`, `Description`, `RecommendedPlayers` | Metadata written to `war3map.w3i`. An empty value keeps the value in the source map. |
| `DataSet`, `DataVersion` | The balance settings. If you set neither, the map keeps the ones World Editor saved. |
| `Melee` | World Editor's melee flag. With it on, the game reads the Default data set as Melee. |
| `Components` | The starting game components. Use `Components.Add(new Start())`. The list has no setter. |
| `PlayerComponents` | Factories for starting player components. Use `PlayerComponents.Add(() => new PlayerRules())` to create a fresh instance per player. |
| `Slots` | Player slots, teams, races, and starts. `Slots.Open(4)` gives an open lobby for up to four people instead. If you leave this list empty, Moonwell keeps the source map's setup. |
| `SaveFolder`, `SaveKey` | Settings for player files and saves. |
| `Tileset` | The map's base tileset: its ground, cliffs, and lighting. Placed doodads and trees stay as they are. |
| `LoadingScreen`, `CameraBounds`, `LightEnvironment`, `SoundEnvironment`, `AmbientSounds` | Optional overrides for the source map's presentation. `CameraBounds` takes a `Bounds`, such as `Bounds.FromCorners(-2560, -2048, 2304, 2560)`. |
| `StartCovered` | Starts the map with a black screen and no HUD until the code calls `Game.LiftCover()`. |
| `HeroConstants` | What a hero's attributes give, such as `HeroConstants.LifePerStrength = 20f`. |
| `SupportedGraphics`, `StockAssets` | The graphics modes the map supports, and whether stock objects use their Classic look in every mode. |
| `LoadingEmblem` | The race whose emblem the game draws over a loading screen. It is always written and defaults to `HudRace.Selectable`, which draws none. |

`DataSet` offers `Default`, `Custom`, and `Melee`. `DataVersion` offers `ReignOfChaos`, `FrozenThrone`, and `ForsakenKingdom`. These settings select object data within the supported Reforged game. The summaries of the [`Map` class](https://github.com/wc3-dev/moonwell/blob/v0.70.0/src/Moonwell/Actors/Map.cs) describe every setting.

`ObjectTypes.IdOf<T>()` gives the ID of a class anywhere, also in the map's constructor and in a static field.

## Custom assets

Place files in `assets/` at the path Warcraft III should use. For example, `assets\Textures\Champion.blp` becomes `Textures\Champion.blp` inside the map. The build stages the assets and takes them over any files with the same path in the source map. A PNG becomes a BLP at the same path, and each side must be a power of two. `moonwell convert` changes a texture, or a folder of them, between PNG, DDS, and BLP.

Use `moonwell mdx` to inspect a model's dependencies, and `moonwell game find` to check paths in the game installation. See [CLI & Build](/moonwell/reference/cli-and-build/).

## Working with World Editor

Open the project's `map.w3x/` folder in World Editor. Edit the terrain, regions, cameras, and placements there and save. The next Moonwell build uses that source folder and writes its playable output under `build/`.

The folder must be named `map.w3x`. A project from an older version may have it as `map/`: the build stops and says to rename it.

The build replaces the script World Editor saved, so GUI triggers and custom script in the map do not run. The build warns about them. To keep them, make a project from the map with `moonwell import`.

Use `moonwell resize 128 128` to give the ground another size. It changes the ground, pathing, shadows, minimap, and bounds together.

### Placing code-declared objects in World Editor

1. Close World Editor.
2. Run `moonwell objects --to-map` in the project.
3. Reopen `map.w3x/`, place the objects, and save.

This command builds and writes the generated object files, assets, and import list back to the source map. Repeat it when you add a code-declared object you want to place or update an asset that the editor needs. The next build keeps the placements and takes object fields from the C# declaration when it shares an ID with a source object.

Use `moonwell import <map> <name>` to start a project from an existing map. The command keeps imported map data and converts supported object definitions to C#. To take only the ground of another map into a project, use `moonwell import <map> --terrain`. It previews its changes until you pass `--write`. Add `--area` and `--to` to take one rectangle of the ground and say where it goes.
