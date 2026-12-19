---
title: Data files and JSON
description: Turn JSON and CSV files into typed C# the build writes, and read and write JSON in the game with Moonwell.Json.
---

## Data files

JSON and CSV files in the project's `data` folder become typed C# that the build writes before it compiles. Object constructors and game code read them by name, and a wrong name is a compile error. The class is `Data`, with a class for each file: `data\waves.json` is `Data.Waves`. It is in the `Moonwell` namespace and needs no package.

Run `moonwell build` once after you add or change a file, so that the editor and `dotnet build` see it. A plain `dotnet build` of a project whose `data` holds files stops with one line when `build\generated\Data.g.cs` is missing or older than a file.

Choose JSON for data you write in an editor, as a value may be a list or an object. Choose CSV for data you keep in a spreadsheet. Both make the same classes.

```text
data\waves.json
[
  { "Wave": 1, "Unit": "Footman", "Count": 10 },
  { "Wave": 2, "Unit": "Knight", "Count": 4 }
]
```

```csharp
foreach (var wave in Data.Waves.All) { Game.Print(wave.Unit + " x" + wave.Count); }
```

### JSON shapes

- A JSON file is typed from its shape. An object is a class of its keys (`Data.Quests.Intro.Title`). The objects in a list share a class with every key they have. A whole number is an `int`.
- A number written with a point is a `float`, so write `75.0` for a field that takes `float`s, as `Levels(...)` does. One such number in a list makes the whole field `float`.
- A list at the top of the file is `All`.

### CSV shapes

- A CSV file is a table. `Wave,Unit,Count` on its first line names the columns, and each line after it is a `Row`, in `All` in the file's order.
- When the first column holds names, each row is also a member named by it, with its words run together: `Big Bash` is `BigBash`.
- A column is `int` when every value is a whole number, else `float` when every value is a number, else text.
- A value with a `;` makes a list: `75;150;225`.
- `Damage:float`, `:int`, or `:text` in the header gives the type. An empty value is 0, or the empty text or list. Write `Note:text` for a column that is empty in every row.
- A first column that repeats is written `Scene:unnamed`, and the rows are in `All` only.

A name keeps its letters, digits, and `_`, with a capital after each dropped character: `show_music.json` is `Data.Show_music`. Only the files directly in `data` are read.

The build reads on past each mistake, then stops and names every mistake of every file with its line and column, such as `data\quests.json:6:5: Rates holds a number in one place and text in another`. It names at most 50 for a file.

### Objects from data

A data file can make an object class, such as an item, a unit, or an ability, for each entry. In JSON the key `$class` at the top of the file names a class of the map's. Every other key is an entry: the key is its name, and its object holds `Id`, the four-character object id, and its fields.

```text
data\items.json
{
  "$class": "ItemFromRow",
  "Ashbreaker": { "Id": "I001", "Gold": 450, "Damage": [75, 150, 225] }
}
```

```csharp
public abstract class ItemFromRow : Items.ClawsOfAttack15 // the map's own class
{
    protected ItemFromRow(Data.Items.Row row) // takes the row of its own file
    {
        Default.Name = row.Name;              // the entry's key, as written
        Default.GoldCost = row.Gold;
    }
}

var ashbreaker = Item.Create(Data.Items.Ashbreaker.TypeId, x, y, scope); // no switch over the rows
var row = Data.Items.ByTypeId(item.TypeId);                              // null when no row has it
```

- The build writes a class for each entry that inherits the base class. The base class decides the kind, and it must be in the map's own project. A unit, ability, buff, upgrade, or destructable class works as an item's does.
- An entry may hold lists and objects: `"Aura": { "Range": 900 }` is `row.Aura.Range`. A key an entry leaves out is 0, empty text, an empty list, or `null` for an object. The entries share one shape. An entry has no key `Name` or `TypeId`.
- A list gives a value for each level, to read in the constructor of an ability: `Default.Damage = Levels(row.Damage);`.
- A CSV names the class after the colon in the header of the column of ids, and the names in the first column: `Name,Id:ItemFromRow,Gold`, then `Ashbreaker,I001,450`.
- The class of a row is declared with `[ObjectId]`, so `ObjectTypes.IdOf<T>()` and the rules need nothing more. `TypeId` is the id as the number `Item.Create` takes.
- The build names an id that is not four letters or digits, one that two rows have, one that a class in code has, a class that is not in the map's code or has no constructor that takes the row, and an entry with no name or no `Id`.

Thresholds and timings are numbers to tune, so keep them in a `data` file and read them through `Data`.

## Add the package

`Moonwell.Json` reads and writes JSON in the game, as a tree with the names of .NET's `System.Text.Json.Nodes`. A map that does not reference it carries none of its code.

```xml
<PackageReference Include="Moonwell.Json" Version="0.67.0" />
```

Its types are in the `Moonwell.Json` namespace.

```csharp
using Moonwell.Json;

var settings = new JsonObject { ["volume"] = 80, ["name"] = "Åsa", ["shown"] = new JsonArray { "gold", "kills" } };
PlayerFile.Write(player, "settings.txt", settings.ToJsonString()); // {"volume":80,"name":"Åsa","shown":["gold","kills"]}

ReadFile(player, "settings.txt", text =>
{
    var read = text == null ? null : JsonNode.Parse(text);
    var volume = read?["volume"] is { } found ? (int)found : 100;
});
```

- A number is an `int` when it is whole and within `int`, else a `float`, as the game has no `double`.
- `(int)node`, `(float)node`, `(bool)node`, `(string?)node`, and `GetValue<T>()` read a value. `node.AsValue().TryGetValue(out int gold)` says whether it is one.
- A missing key reads as null.
- An object's keys keep the order they were added or read in, so a loop over one goes the same way on every machine.
- `ToJsonString()` writes compact JSON with letters outside ASCII as they are.
- A node is in one object or array at most, as in .NET.
- All of it may be used inside `Local.For` on a tree made there. Changing a tree every machine holds there is MW0048, and so is taking a node of one into a tree made there.
- `JsonNode.Parse` throws a `JsonException`, whose `Position` says where, for text that is no JSON or nests deeper than 64. A file a player edited can be either, so catch it where you read one.

## Files

`PlayerFile.Write(player, "settings.txt", text)` writes a file on that player's computer, in `Documents\Warcraft III\CustomMapData\` and the map's save folder. No other machine writes anything. The folder is the map's `SaveFolder` (`SaveFolder = "MyRpg";` in `Map.cs`), else its name, in letters and digits only.

- A file name has letters, digits, `-`, `_`, and `.`, and ends in `.txt` or `.pld`.
- A file holds about 40,000 bytes of text. A name the game cannot use, or a longer text, writes nothing, and a development build reports it.
- `ReadFile(player, "settings.txt", text => ...)` on a scope reads the file on that player's machine and hands its text to every machine a moment later. The text is null when there is no file, when the player leaves first, or when they are not a person playing. Nothing runs if the scope ends first.
- Inside `Local.For`, `PlayerFile.Read(path)` reads this machine's file at once.
- The game reads a path once a game. Moonwell hides that for what the map writes, so a read of a path gives the text last written to it in this game.
- A replay writes no files, so watching one leaves the players' files as they were. `Game.IsReplay` is true on the machine that watches one. Read it inside `Local.For`.
- The player can open and change a file, so check what you read, or write it encrypted: `PlayerFile.Write(player, "unlocks.txt", text, encrypted: true)`, read back with `encrypted: true`. An encrypted file is sealed under the map's `SaveKey` for that player's name and file name. A file that was changed or copied reads as null. Leave a file plain when the player may edit it, as with settings.
- Reading files needs the `Moonwell.Objects` package, because the game gives a file back through an ability Moonwell adds with the id `AMWf`. No object of the map may have that id.

`Share(player, () => value, value => ...)` on a scope hands every machine what one machine knows: a text, a whole number, a float, or a bool. See [Multiplayer](/moonwell/multiplayer/).

[Data files and JSON in the Moonwell guide](https://github.com/wc3-dev/moonwell/blob/v0.67.0/docs/guide/multiplayer.md#json)
