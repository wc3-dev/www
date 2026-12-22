---
title: Input
description: React to each player's mouse and keyboard with Moonwell.Input.
---

## Add the package

```xml
<PackageReference Include="Moonwell.Input" Version="0.70.0" />
```

The types are in the `Moonwell` namespace. The package gives each player a `Mouse` and a `Keyboard`. Get them with `player.Mouse()` and `player.Keyboard()`. The camera is in a [package of its own](/moonwell/camera/).

## The mouse

Implement `IMouseWatch` on a player component, a game component, or a buff, and write the reactions you need. They are synced events, so they may change the game.

```csharp
using Moonwell;

public sealed class Aim : PlayerComponent, IMouseWatch
{
    public void OnMousePressed(Mouse mouse, MouseButton button)
    {
        if (button == MouseButton.Left) Game.Print("Clicked at " + mouse.Position);
    }
}
```

| Member | Use |
| --- | --- |
| `OnMousePressed(mouse, button)`, `OnMouseReleased(mouse, button)` | A press or release of `MouseButton.Left`, `Middle`, or `Right`. |
| `OnMouseMoved(mouse)` | The cursor moved. |
| `mouse.X`, `Y`, `Position`, `HasPosition` | The place on the ground the cursor last pressed or moved to. The same on every machine. |
| `mouse.IsDown(button)` | Whether a button is held. Use it for holds. Hear a click with `OnMousePressed`, because a press and its release can arrive in one instant. |
| `mouse.ScreenX`, `ScreenY`, `FocusUnit`, `IsHeldNow(button)` | This machine's own reads, so use them inside `Local.For`. `ScreenX` and `ScreenY` are pixels from the window's top left. |
| `mouse.TrackMoves(scope)` | Listens to the player's moves until the scope ends. See below. |

Online, the events arrive after the network delay. A press over the command card, the minimap, or the portrait arrives with the ground under it. A press over the interface cannot be told from one on the ground. A click on a button of your own arrives with the frame's own click, so ignore a press that comes with one.

### What listening costs

The moves of a mouse are synced events, 120 to 240 a second for each player moving it. So Moonwell listens only for what the map's code uses:

- A map that never names `Mouse` or `IMouseWatch` listens to no mouse event.
- A map that never reads `X`, `Y`, `Position`, or `HasPosition` and writes no `OnMouseMoved` listens to presses and releases only.
- A map that calls `TrackMoves` listens to the moves of that player only while the tracker is held. `X`, `Y`, and `Position` follow the cursor for that time.
- An `OnMouseMoved` in a class that calls `TrackMoves` runs for that time only. In a class that never calls it, it hears every move from the start.

```csharp
var follow = player.Mouse().TrackMoves(aiming);
follow.End();
```

A targeting ring that follows the cursor therefore costs the moves of the one player who is aiming. `TrackMoves` is not for `Local.For`.

## The keyboard

Implement `IKeyWatch` to hear every key of each player, with any modifiers, as synced events.

```csharp
using Moonwell;

public sealed class Dash : PlayerComponent, IKeyWatch
{
    public void OnKeyPressed(Keyboard keyboard, Key key)
    {
        if (key == Key.Q && keyboard.Shift) { Game.Print("Shift+Q"); }
    }
}
```

- `OnKeyPressed` runs once for each press. A held key's repeats run nothing. `keyboard.IsDown(Key.W)` stays true until the release, which is what movement reads.
- `Shift`, `Control`, and `Alt` are what the player's last key event held, the same on every machine.
- `IsHeldNow(key)` is this machine's own, so use it inside `Local.For`.
- `Key` has .NET's names: `Key.Enter`, `Key.D0` for the 0 above the letters, `Key.LeftShift`. The punctuation keys are numbered, such as `Key.Oem1`.
- Keys typed in the chat box fire nothing, and the game still does what it does with a key.
- When the game loses the keyboard (Alt+Tab, a click outside its window), it sends no release. Each machine checks every quarter second, so `OnKeyReleased` can come up to half a second late.

A key you bind should be one the game leaves alone, or the player does both. Each player picks a hotkey layout and a map does not see which. The letters left in both layouts are I, J, K, L, and U. Grid hotkeys also leave M, O, and P. Esc, Enter, Space, Tab, F1, F9 to F12, and the arrow keys are the game's. A map that takes `Key.Space` or `Key.Enter` should ignore presses in its first second, because the key that closes the loading screen may arrive as a press.

## Things to know

- The cursor's position does not follow a camera move, and the point (0, 0) and the top-right corner of the world are not places. The mouse keeps its last position on them.
- In a test, `Moonwell.Simulation` sends keys and clicks. See [Simulated tests](/moonwell/simulation/#input-and-cameras).
