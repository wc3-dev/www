---
title: UI kit
description: Windows, tabs, lists, icon slots, shops, talent trees, and unit frames made of parts, with Moonwell.Kit.
---

## Add the package

```xml
<PackageReference Include="Moonwell.Kit" Version="0.70.0" />
```

The types are in the `Moonwell` namespace. The kit builds on [Frames](/moonwell/frames/), so it brings `Moonwell.Frames` with it. Each part of the kit is a frame: set it, listen to its events, add frames to it, or inherit it. A part keeps one set of values for everyone, as frames do. A click on a tab changes every player's view of it, so give each player a window of their own with `shownTo:`.

## Windows, tabs, lists, and slots

```csharp
using Moonwell;

var bag = Screen.Add(new Window { Title = "Bag", Width = 0.3f, Height = 0.25f }, this, shownTo: owner);
var tabs = bag.Add(new Tabs());
var slots = tabs.Page("Gear").Add(new SlotGrid { Columns = 4, Rows = 3 });
slots[0].Icon = @"ReplaceableTextures\CommandButtons\BTNSteelMelee.blp";
slots[0].Tooltip = new RichTooltip { Icon = slots[0].Icon, Title = "Sword", Text = "+10 damage", Cost = "150 gold" };
slots.Moved += (who, from, to) => from.SwapWith(to);
var heroes = tabs.Page("Heroes").Add(new ScrollList<Unit> { Rows = 6 });
heroes.Items = party;
heroes.Show = (row, hero) => row.Text = hero.Default.Name;
heroes.Picked += (who, hero) => who.Select(hero);
```

| Part | What it is |
| --- | --- |
| `Window` | A panel, 0.3 square unless sized, with a `Title`, a close button (`Closable`) that hides it and runs `Closed`, and a title bar. A click on the bar picks the window up and the next click puts it down. Only a window added to the screen moves, and `Movable = false` keeps it still. A frame added to a window with no place of its own covers the body below the title. |
| `Tabs` | A row of tab buttons over pages. `Page(title)` adds one and gives its panel. The first shows unless `Selected` is set. A click shows the page and runs `Changed`. |
| `ScrollList<T>` | `Rows` rows (8 unless set) of its `Items`. The rows stay and the items move through them, with the wheel or the two buttons at its side. `Show` writes an item onto its row, and `Picked` runs with a clicked row's item. Call `Refresh()` after you change the list itself. |
| `SlotGrid` | `Columns` by `Rows` icon slots, 0.04 square unless `SlotSize` is set. A slot with an icon can be dragged onto a slot of any grid, which runs that grid's `Moved` with the two slots. The grid keeps nothing but icons, so move what the slots hold yourself. `SwapWith` swaps two slots' icons and tooltips. |
| `IconSlot` | `new IconSlot()` is a slot you place alone, as a paper doll's slots round a hero. |
| `RichTooltip` | A tooltip with an `Icon`, a `Title`, and a `Cost` over its `Text`, 0.24 by 0.12 unless sized. `FitText()` sizes a `Tooltip` or `RichTooltip` to its text, and `FitText(maxWidth)` wraps it. Call it again after the text changes. |

Unit names are different for each player's language, so the analyzer rejects `hero.Name` in a row's text (MW0002). `hero.Default.Name` is the declared name.

### Window groups

`Group = "main"` makes a window one of a group. Setting `Visible = true` on one hides the others of the group that the same player sees. `ClosesOnEscape = true` has Esc hide the open windows that have it, for the player who pressed it, and run `Closed` with them. `Closed` does not run for a window a group hid.

```csharp
var stash = new Window { Title = "Stash", Group = "main", ClosesOnEscape = true };
var forge = new Window { Title = "Forge", Group = "main", ClosesOnEscape = true };
Screen.Add(stash, this, shownTo: player);
Screen.Add(forge, this, shownTo: player);
stash.Visible = false;
forge.Visible = false;
stash.Visible = true; // closes the forge if it is open
```

## Shops and settings

`ShopWindow` is a ready shop. `Sell(new ShopEntry { ... })` puts a good in it, four to a line unless `Columns` is set, as an icon button with a rich tooltip. `Remove` takes one out. A click checks that the good is in stock and that the player has its `Cost` in gold and its `Lumber`, takes them, and runs `Sold` with the player and the good. Your code gives what was bought. A refusal shows the game's error line, and `Refusal` adds a reason of your own. Inherit `ShopEntry` to carry what is sold.

```csharp
var shop = Screen.Add(new ShopWindow { Title = "Blacksmith" }, this, shownTo: buyer);
shop.Sell(new ShopEntry { Icon = @"ReplaceableTextures\CommandButtons\BTNSteelMelee.blp", Name = "Sword", Text = "+10 damage", Cost = 150 });
shop.Sold += (who, entry) => who.Print("You bought: " + entry.Name); // the gold is already taken
```

`Stock` is the most the window holds of a good (0 for no limit) and `Restock` is the seconds until one comes back. The stock is shared by everyone the window is shown to.

`Sell<T>(entry)` sells an item class. The window's `Buyer` is given the item before `Sold` runs, and a click with no `Buyer` is refused. The game gives no item's cost at runtime, so the entry carries it. `TooltipFor` gives each good a tooltip of your own.

```csharp
var potion = StandardItem.DefaultOf<Items.PotionOfHealing>();
var potions = Screen.Add(new ShopWindow { Buyer = hero }, this, shownTo: hero.Owner);
potions.Sell<Items.PotionOfHealing>(new ShopEntry { Icon = potion.Icon, Name = potion.Name, Cost = potion.GoldCost, Stock = 3, Restock = 30f });
```

`SettingsWindow` is a settings window for one player. `Check(label, on)` adds a check box, `Slider(label, min, max)` a slider, and `Choice(label, "Slow", "Fast")` a button that steps through choices. Each returns a `Setting` with a `Value` and a `Changed` event. The values are kept in the player's `kit-settings.txt` (`FileName`) and come back in their next game a moment after the window is added, running `Changed` once. A person with no file keeps each setting's own value and `Changed` does not run for it. Call `setting.Set(setting.Value)` to run it. The sample needs [`Moonwell.Camera`](/moonwell/camera/) for the camera distance.

```csharp
var settings = new SettingsWindow();
var damage = settings.Check("Show damage numbers", on: true);
var zoom = settings.Slider("Camera distance", 1650f, 3000f);
zoom.Changed += (who, distance) => { who.Camera().SetDistance(distance); };
Screen.Add(settings, this, shownTo: player);
```

## Scoreboard, research tree, and talents

`Scoreboard` shows a `Board<Player>`, core's scoreboard, in the kit's look: its columns, and a row for each of its players in the game, in their colour. When a team has more than one player, the players go under a line for each team with its totals. Rows are sorted by the first column of whole numbers, highest first, or the one `SortBy(name)` names. It is drawn again twice a second, and at each `Refresh()`.

```csharp
var board = Board.Create("Scores", Player.Users, this);
board.Column("Gold", player => player.Gold.ToString());
board.Visible = false; // hides the game's own multiboard, not the window
Screen.Add(new Scoreboard(board), Game.Instance);
```

`TreeView` is a tree of items in tiers and columns, as a research screen. Add a `TreeItem` for each with its `Tier`, `Column`, and `Needs`. The tree places them, draws a line to each from what it needs, and sizes itself to them. Everything an item does is yours: its `Clicked`, its `Tooltip`, its look, and a label added to it. Inherit `TreeItem` to carry what it stands for. `ItemSize` is 0.04, `ColumnGap` 0.03, and `TierGap` 0.024 unless set.

```csharp
public sealed class Research : TreeItem
{
    public int Gold, Lumber;
    public float Seconds;
}

var tree = new TreeView { ColumnGap = 0.06f, TierGap = 0.02f, Foot = 0.015f, Anchor = FramePoint.TopLeft, Offset = new Vector2(0.04f, -0.05f) };
var steel = tree.Add(new Research { Icon = @"ReplaceableTextures\CommandButtons\BTNSteelMelee.blp", Gold = 100, Seconds = 30f });
var mithril = tree.Add(new Research
{
    Icon = @"ReplaceableTextures\CommandButtons\BTNThoriumMelee.blp", Tier = 1, Column = 1, Gold = 250, Lumber = 100, Seconds = 60f,
    Needs = new[] { steel },
});
var cost = mithril.Add(new Label { Text = "250 gold", Alignment = FramePoint.Top, Width = 0.09f, Height = 0.012f });
cost.Attach(FramePoint.Top, mithril, FramePoint.Bottom, 0f, -0.002f);
mithril.Clicked += who => who.Print("Researching");
var screen = Screen.Add(new Window { Title = "Research", Width = tree.Width + 0.08f, Height = tree.Height + 0.08f }, this, shownTo: player);
screen.Add(tree);
```

`TalentTree` is a hero's talents and their rules, with no window, so a computer player's hero can have talents too. `TalentWindow` shows a tree, built on `TreeView`. A talent is a class that inherits `Talent`. Its constructor sets `Name`, `Icon`, `Text`, `MaxRank`, `Tree`, `Row`, `Column`, and `Needs<OtherTalent>(rank)`. The tree adds the talent to the hero as a component at its first rank. `OnRankChanged` runs at each rank with a new `RankScope` that ends at the next rank, so a modifier held by it belongs to that rank. A click by the hero's owner learns a rank when the hero has a point, the talent is below its most rank, `Row` times `PointsPerRow` points (5 unless set) are spent, and the talent it needs is at its rank. `Learned` runs after. `Learn<Cleave>()` does the same from code. You give the points: `tree.Points += 1`, as in `OnLevelUp`.

```csharp
public sealed class Cleave : Talent
{
    public Cleave()
    {
        Name = "Cleave";
        Icon = @"ReplaceableTextures\CommandButtons\BTNCleavingAttack.blp";
        MaxRank = 3;
        Column = 1;
    }

    protected override void OnRankChanged()
    {
        Hero.Modify(Stat.Damage, percent: 5 * Rank, heldBy: RankScope);
    }
}

var tree = new TalentTree(hero);
tree.Add(() => new Cleave());
tree.Points = 3;
var window = Screen.Add(new TalentWindow(tree), hero, shownTo: hero.Owner);
window.TooltipFor = (talent, rank) => new RichTooltip { Theme = window.Theme, Title = talent.Name, Text = 5 * rank + "% more damage" };
```

Talents that set `Tree = "Arms"` go on a tab of that name. The tabs share the points, and a row opens by the points spent on its own tab. Either every talent of a tree names a tab, or none does. `Ranks()` gives a list for a `[Saved]` field and `Restore(ranks)` brings it back. `Reset()` takes every rank back and gives the points back. `new TalentTree(player)` is a tree for a player who has no hero.

## Parts of the HUD

These parts are frames for a unit's frame, its bars, action buttons, a cast bar, and the minimap. Each piece is a frame of its own, which you may place again, size, or give another texture.

```csharp
var frame = Screen.Add(new UnitFrame { Anchor = FramePoint.Left }, this, shownTo: player);
frame.Follow(hero); // icon, name, level, life, mana, and buffs, followed from now on
var fire = bar.Add(new ActionButton { Icon = @"ReplaceableTextures\CommandButtons\BTNFireBolt.blp", Hotkey = "Q" });
fire.Clicked += who => who.Print("Fireball");
fire.Cooldown(8f); // dark, then uncovered clockwise over 8 seconds
fire.Count = 3;

var cast = Screen.Add(new CastBar(), this, shownTo: player);
cast.Follow(hero); // the hero's casts and channels
cast.Start("Fireball", 2.5f, @"ReplaceableTextures\CommandButtons\BTNFireBolt.blp");
cast.Interrupt();

var selected = Screen.Add(new SelectionList { Anchor = FramePoint.Left }, this, shownTo: player);
selected.Follow(player);

var cluster = Screen.Add(new MinimapCluster { Anchor = FramePoint.Right }, this, shownTo: player);
cluster.Follow(player); // their minimap in a border, with their gold, lumber, and food
```

| Part | What it is |
| --- | --- |
| `StatusBar` | A bar that follows a unit's life, mana, or experience with `Follow(unit, Vital.Life)`. The text is `BarText.Values`, `Percent`, or `None`. `Follow(unit, stat, outOf)` makes the bar any stat out of another stat. `Overlay(stat)` draws a second layer over it, such as `Overlay(Barrier.Total)` for a [barrier](/moonwell/damage/#barriers). |
| `StatList` | Rows of a stat's name and value for one unit: `list.Follow(hero, Stat.Armor, CombatStats.CritChance)`. A row's tooltip lists the base and each modifier that counts. |
| `UnitFrame` | `Portrait`, `NameLabel`, `LevelLabel`, `Life`, `Mana`, `Buffs`, `Stats`, and `Art`, an image over the bars for your own frame art. It is hidden until `Follow(unit)`. `FollowPet(master)` shows a unit's `Pet` instead, and the next one when it changes. `Compact()` lays the frame out small. `Clickable = true` selects its unit on a click. Override `OnShown(unit)` in your own class. |
| `ActionButton` | An icon button with a `Hotkey` label, a `Count`, and `Cooldown(seconds)`. `Selected` shows a frame round the button. The hotkey only shows the key. |
| `GameButton` | Kit's look over one of the game's own command or item buttons, which keep casting and their cooldown. `Follow(player, place)` takes a command button and `FollowItem(player, slot)` an item button. Add it with `Screen.AddOver`. The game's own letter and count stay beside Kit's unless `HidesGameLabels` is set, which works in a game with one person only. |
| `CastBar` | `Follow(unit)` shows a unit's casts. `Start`, `Channel`, `Stop`, and `Interrupt` drive it from code. |
| `BuffRow` | A row of a unit's buffs, with `Follow(unit)`. `Follow(unit, harmful: true)` shows only the harmful ones. |
| `SelectionList`, `UnitList` | A list of the units a player selected, and a list of units you pick with a filter. |
| `MinimapCluster` | A player's minimap in a border with their gold, lumber, and food. |

A bar reads the unit 20 times a second on one timer for every part, and draws again only when the value changed.

## Themes

`Kit.Theme` sets the look of the parts made from then on, and a part's `Theme` its own. `Theme.PlayersRace` (unless set) is the game's window, which shows each player their own race's art. `Theme.Human`, `Orc`, `NightElf`, and `Undead` show that race's to everyone. `new Theme { Window = "MyWindow" }` uses a window from your own `.fdf` file. `Theme.WindowAnchor` and `Theme.WindowOffset` say where a window stands on the screen, the centre unless set. A theme's `TitleSize`, `TextSize`, `BarTextSize`, and `Font` give the parts' text. A label takes them only when it is made, so give a part its theme before you add it.

Set `Kit.Theme` in the map class's constructor, where the map's look is declared. A part made before it is set takes the default look.

## Things to know

- Events run as frames' do: synced, with the player, and not inside `Local.For`.
- The ready-made windows keep one set of values for everyone. Show one to one player with `shownTo:`.
