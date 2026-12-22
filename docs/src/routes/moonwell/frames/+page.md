---
title: Frames
description: Make panels, text, images, buttons, and sliders on each player's screen with Moonwell.Frames.
---

## Add the package

```xml
<PackageReference Include="Moonwell.Frames" Version="0.70.0" />
```

The types are in the `Moonwell` namespace. The package is for the map's own interface: panels, labels, images, and the controls on each player's screen. [UI kit](/moonwell/ui-kit/) builds ready-made windows on it.

## Make and add a frame

Make a frame with `new`, set it, and add it. Add it to the screen in a scope, which ends the frame when the scope ends, or to another frame, which ends it with that frame. A frame is added once. Adding it again is refused and reported.

```csharp
using Moonwell;

public sealed class Hud : GameComponent
{
    public override void OnGameStart()
    {
        var quest = Screen.Add(new Panel { Width = 0.24f, Height = 0.1f, Anchor = FramePoint.TopRight, Offset = new Vector2(-0.01f, -0.05f) }, this);
        quest.Add(new Label { Text = "Find the sword", Anchor = FramePoint.Top, Offset = new Vector2(0f, -0.03f), Alignment = FramePoint.Top });
        quest.Add(new Image { Texture = @"ReplaceableTextures\CommandButtons\BTNFootman.blp", Width = 0.03f, Height = 0.03f, Anchor = FramePoint.Left, Offset = new Vector2(0.03f, 0f) });
        Screen.Add(new Label { Text = "Only you see this" }, this, shownTo: Player.One);
    }
}
```

`shownTo: player` makes a frame for that player only. It is made on every machine and shown on that player's, so the game's handles stay the same everywhere.

| Call | What it does |
| --- | --- |
| `Screen.Add(frame, scope)` | Puts the frame across the whole width of each player's window, beneath the game's HUD. The HUD's art draws over it. |
| `Screen.AddOver(frame, scope)` | Puts the frame over the HUD, inside the 4:3 middle of the screen, for what must cover it. |
| `Screen.AddTo(frame, gameFrame, scope)` | Shows the frame only while a frame of the game's HUD shows. Name the game's frame as in its `.fdf` file, or pass a piece such as `player.GameUi().Portrait`. |
| `parent.Add(child)` | Adds a child to a frame. |
| `parent.Add(child, x, y, width, height)` | Places the child from the parent's top left, y down. |
| `frame.End()` | Hides the frame and the frames in it. The game reuses its frame for the next one of the same kind. |

A frame cannot sit on both layers. The 4:3 middle of the screen is 0.8 wide and 0.6 high. The whole width is wider on a wide window. Frames anchored to the screen's edges follow the window when it is resized.

## Place a frame

A frame sits by its `Anchor` on the same point of its parent, moved by `Offset`. The anchor is `Center` unless set. The units are the game's: the screen is 0.6 high. A side left at 0 keeps the size the frame's template gives, so a `Button` given only a `Width` keeps its height. A `Label` given only a `Width` is as tall as its lines.

| Member | Use |
| --- | --- |
| `Anchor`, `Offset` | The point of the parent the frame sits on, and the move from it. |
| `Width`, `Height` | The size. |
| `Attach(point, other, otherPoint, x, y)` | Ties one of the frame's points to a point of another frame. A second `Attach` stretches the frame between the two. |
| `Fill(other)` | Covers another frame. |
| `Scale` | Scales the size and keeps the place. `Offset` and `Width` still read as you set them. |
| `Visible`, `Alpha`, `Level` | Shows or hides, fades from 0 to 255, and draws above siblings with a lower level. |

### Units of your own

`DesignHeight` on a frame says how many units high the screen is for it and the frames added to it. With `DesignHeight = 768`, a layout copied from a mock-up 768 pixels high is written as it is. Set it before the other numbers. It counts for `Width`, `Height`, `Offset`, `Attach`, `Gap`, `Padding`, cells, `Label.Size`, and `panel.Add(child, x, y, width, height)`. A frame without one uses the game's units.

```csharp
var card = Screen.Add(new Panel { DesignHeight = 768, Width = 260, Height = 120, Anchor = FramePoint.Left, Offset = new Vector2(20, 0) }, this);
card.Add(new Label { Text = "Find the sword", Size = 14 }, 24, 24, 212, 20);
```

### Tweens

`MoveTo`, `SizeTo`, `ScaleTo`, `FadeTo`, and a label's `ColorTo` move a value over time, with an ease from `Ease` (linear unless given). `Tween(seconds, ease, step)` runs any code, given how far along it is. A tween steps 32 times a second on every machine and ends with the frame. A new tween of a kind stops the frame's last one of that kind. Each returns a `Tween` with `Stop()`, `IsRunning`, and `Finished`, which runs once the end is reached. A tween is not for `Local.For`.

```csharp
toast.FadeTo(255, 0.3f).Finished += () => toast.After(2f, () => toast.FadeTo(0, 0.5f, Ease.InQuad));
panel.MoveTo(new Vector2(0f, -0.05f), 0.4f, Ease.OutBack);
icon.Tween(1f, Ease.InOutSine, t => icon.Scale = 1f + 0.2f * t);
```

## The frames

| Frame | What it is |
| --- | --- |
| `Panel` | Holds other frames. It has the game's window look unless its `Template` says otherwise: `Template = ""` draws nothing. `Template = Panel.SlimTemplate` gives a thin border. `Inset` is the border's width, 0.024 for the window look and 0.01 for the slim one. |
| `Label` | Text in the game's font. `Text`, `Alignment` (top left unless set), `Color`, `Size`, `Font` (a `.ttf` in the map's assets), `Shadow`, `Outline`, and `Overflow`. |
| `Image` | Shows a `Texture`. `Dimmed = true` draws it as a locked icon. |
| `AnimatedImage` | An image that plays the textures in `Frames` every `Interval` seconds. `Play()`, `Stop()`, `Loop`. |
| `Button` | Text on the game's button. Events `Clicked` and `DoubleClicked`. |
| `IconButton` | A square button with an `Icon`. Event `Clicked`. `Dimmed = true` draws it as a locked icon, and it still takes clicks. |
| `CheckBox` | `Checked` and the event `Toggled`. |
| `Slider` | `Min`, `Max`, `Step`, `Value` and the event `ValueChanged`. |
| `TextBox` | A line the player types. `Text`, `MaxLength`, and the events `TextChanged` and `Submitted` (Enter). |
| `TextArea` | Lines of text, the last one added at the bottom. `AddLine`. |
| `ProgressBar` | Draws its `Texture` over the share of its width that `Value` is of `Min` to `Max`. |
| `ModelView` | Shows a model, such as a unit, from the models the build copies out of a `.models.csv`. |
| `Tooltip` | A bordered box that shows beside a frame while the mouse rests on it. Set `frame.Tooltip = new Tooltip { Text = "..." }`. It is 0.2 by 0.06 unless sized. |

Settings of a label that the game takes only from a template, which are `Size`, `Font`, `Shadow`, and `Outline`, are read when the label is made. Set them before you add it. `Size` is the text's height in the label's units. In the game's units, `0.0095f` is the game's own text, `0.015f` is larger, and the sizes drawn run from 0.005 to 0.04. A label's `Outline` is eight copies of the text drawn by hand, so use it for a few labels, not for a list.

`label.Measure(text, maxWidth)` returns the width and height the text takes, the same on every machine. Text width depends on the player's window, so no width is every player's. `MeasureWidest` gives the widest over the common window heights, and a label's `Overflow` (`Clip` or `Scroll`) uses it to cut text by the same lines on every machine. The default, `Show`, draws all the text, past the label's `Height` too.

A panel with a look catches clicks, so they do not reach the units beneath it. Labels, images, and empty panels let clicks through. Set `CatchesClicks = true` on one to catch them.

### Rows, columns, and grids

`Row`, `Column`, and `Grid` draw nothing unless given a `Template`. They place the frames added to them in the order added: a row left to right, a column top to bottom, a grid in cells (`Columns`, `CellWidth`, `CellHeight`), with `Gap` between and `Padding` around. A hidden frame takes no room. A container with no `Width` or `Height` takes its size from the frames in it. Set both `CellWidth` and `CellHeight` of a grid, because it does not take a cell size from its frames.

```csharp
var grid = bag.Add(new Grid { Columns = 4, CellWidth = 0.04f, CellHeight = 0.04f, Gap = 0.004f, Padding = 0.01f });
foreach (var pic in pics) grid.Add(pic);
bag.Add(new Label { Text = "Bag", Size = 0.014f, Outline = Color.Black }, 0.01f, 0.01f, 0.1f, 0.03f);
```

## Events

A frame's events are C# events. They run with the player who clicked, and with a value where there is one. They are synced, so a handler may change the game. Every frame has `Wheel`, in notches with up positive.

```csharp
using Moonwell;

public sealed class Shop : Panel
{
    public Shop()
    {
        Width = 0.3f;
        Height = 0.16f;
        var row = Add(new Row { Width = 0.26f, Height = 0.04f, Gap = 0.01f, Anchor = FramePoint.Top, Offset = new Vector2(0f, -0.03f) });
        var buy = row.Add(new Button { Text = "Buy", Width = 0.12f, Height = 0.035f });
        buy.Clicked += who => who.Gold -= 100;
        var amount = Add(new Slider { Max = 10f, Anchor = FramePoint.Bottom, Offset = new Vector2(0f, 0.03f) });
        amount.ValueChanged += (who, value) => buy.Text = "Buy " + value;
    }
}
```

Show it with `Screen.Add(new Shop(), this, shownTo: buyer)`.

- A `CheckBox`, a `Slider`, and a `TextBox` belong to one player. Add them to a frame made for that player, as `Shop` above. A development build reports one that is not.
- A frame listened to for the mouse takes the mouse, so a click there stops there.
- `MouseEntered` and `MouseLeft` run on that player's machine only, when their mouse comes onto the frame and goes off it. Use them for looks. A handler is checked as a `Local.For` block is, so it may change only what that player sees.
- A handler that throws is reported, and the frame's other handlers still run.
- Subscribing inside `Local.For` is refused (MW0048).
- A value you set from code does not run its own handler.
- After a click on a button, an icon button, or a check box, Moonwell gives the keyboard back to the game, so the hotkeys keep working. `KeepsKeyboard = true` on the frame keeps it instead.

`Enabled = false` turns a frame off for everyone. `SetEnabledFor(player, false)` turns it off for one player and `true` turns it on again. It is synced, so a screen every player sees can turn off a player's choices once they pick.

```csharp
foreach (var choice in choices)
{
    choice.Clicked += who =>
    {
        foreach (var c in choices) c.SetEnabledFor(who, false);
    };
}
```

### Drag and drop

A click picks up a frame with `Draggable = true`. A click on a frame listened to for `Dropped` drops it there. `Dropped` runs with the player and the frame dropped. Right-click, Esc, or a click anywhere else puts it back. While a frame is held, its `DragIcon` follows that player's cursor. An icon button's `Icon` and an image's `Texture` are the default.

```csharp
var sword = bag.Add(new IconButton { Icon = @"ReplaceableTextures\CommandButtons\BTNSteelMelee.blp", Draggable = true });
var hand = bag.Add(new IconButton());
hand.Dropped += (who, dragged) => hand.Icon = ((IconButton)dragged).Icon;
```

## The game's own interface

`player.GameUi()` is that player's view of the game's HUD. What you set changes only that player's screen, and lasts until you set it again.

```csharp
player.GameUi().Minimap.Visible = false;
menu.Clicked += who => who.GameUi().OpenMenu();
foreach (var p in Player.Users) { p.GameUi().Menu.SaveGame.Enabled = false; }
```

| Member | Use |
| --- | --- |
| `Visible` | Hides the whole HUD. The command buttons and life bars stay. |
| `Minimap`, `Portrait`, `HeroBar`, `TopBar`, `CommandButtons`, `ItemButtons`, `SelectionIcons`, `UnitDetails`, `UnitName`, `BuildQueue`, `ChatMessages` | Pieces of the HUD, each with `Visible`. The minimap, the buttons, and the selection icons also move with `Attach` and `Fill`, and size with `Scale`. `Reset()` puts a moved piece back. |
| `OpenMenu()`, `OpenAllies()`, `OpenQuests()`, `OpenLog()` | Open the game's menu, allies, quest log, and message log, so a button of your own can stand in for the top bar's. |
| `Menu` | The game's menu buttons, with `Visible`, `Enabled`, and `Text` for that player alone. |
| `ChatBox` | Read only. `Text`, and the events `TextChanged` and `Submitted`. |
| `Portrait.Fill(frame)` | Shows the portrait of the first selected unit on a frame of your own. |

`Menu.Return` cannot be disabled, because it holds Esc too and the game would stay paused. `Return.Enabled = false` throws. Hide it with `Visible = false`, which leaves Esc working.

A name of a frame of the game's that is a text or a texture, not a frame of its own, crashes the game when it is written as a string. The build reports it (MW0057).

## Things to know

- `End()` never destroys a frame, because destroying frames can crash the game. The next frame of the same kind takes the hidden one.
- A game saved with the game's own Save Game and loaded loses every frame the map made. Moonwell makes them again at the load, with text, colour, values, places, tooltips, and events. `Handle` is a new frame then, so redo anything you did to it yourself in a game component's `OnGameLoaded`.
- Reads give what the map set, the same on every machine, so they are fine inside `Local.For`. Setting, making, and adding are not, with two exceptions. `Visible` set inside `Local.For` shows or hides the frame on that machine only, and the `Text` of a label or tooltip set there shows on that machine only, until it is set outside again. See [Multiplayer](/moonwell/multiplayer/).
- A template the game does not have is reported in every build. The frame is made by its type instead.
- A window from your own `.fdf` file comes whole. Put the file in `assets/` and write `new Panel { Template = "ShopWindow" }`. `window.Child<Label>("ShopTitle")` finds a part by its name in the `.fdf`.
- `Handle` is the game's frame, for anything Moonwell does not do yet.
- A map that listens for clicks and keys reads them with [Input](/moonwell/input/).
