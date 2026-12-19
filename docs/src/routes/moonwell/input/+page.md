---
title: Input
description: React to each player's mouse and keyboard and control each player's camera with Moonwell.Input.
---

## Add the package

```xml
<PackageReference Include="Moonwell.Input" Version="0.67.0" />
```

The types are in the `Moonwell` namespace. The package gives each player a `Mouse`, a `Keyboard`, and a `Camera`. Get them with `player.Mouse()`, `player.Keyboard()`, and `player.Camera()`.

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
- A map that calls `TrackMoves` listens to the moves of that player only while the tracker is held. The position and `OnMouseMoved` follow the cursor for that time.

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

## The camera

A camera read gives this machine's camera, whichever player's it is read from, so read it inside `Local.For`. Changing a camera is safe anywhere and moves only that player's.

```csharp
player.Camera().Apply(CameraSetup.Create(0f, 0f, distance: 1200f), 2f);
player.Camera().SetAngleOfAttack(360f - 40f);
player.Camera().Keep(aiming);
```

| Member | Use |
| --- | --- |
| `PanTo`, `SetDistance`, `SetAngleOfAttack`, `SetRotation`, `SetRoll`, `SetFieldOfView`, `SetFarZ`, `SetZOffset` | Change one value, over the seconds given or at once. |
| `Target`, `Eye`, `Distance`, `AngleOfAttack`, `Rotation`, `Roll`, `FieldOfView`, `FarZ`, `ZOffset` | Read the camera. |
| `Follow(unit)`, `StopFollowing()` | Keep the camera on a unit. |
| `Apply(setup, seconds)` | Moves to a `CameraSetup`: one placed in World Editor, got with `CameraSetup.Named("Intro")` (the build checks the name), or made with `CameraSetup.Create`. |
| `Reset(seconds)` | Puts the camera back to the game's own. |
| `SetBounds`, `ResetBounds`, `LockZoom`, `LockRotation`, `Shake`, `StopShake`, `PlayModel` | Limits, a shake, and a camera model. |
| `Keep(scope)` | Puts the camera back as it was when the scope ends. Call it outside `Local.For`, and before the demo moves the camera. Locks, bounds, and a shake are not kept. |

The angle of attack is in degrees and counts from 360, level, down to 270, straight down. The game's own view is 304. Forty degrees down is `360f - 40f`. An angle from 0 to 180 puts the eye under the ground, so a development build reports one from 30 to 150.

### Follow cameras

```csharp
ThirdPersonCamera.Start(player, hero, aiming);
TopDownCamera.Start(player, hero, aiming, distance: 1800f);
```

`ThirdPersonCamera` sits behind a unit and turns with it. Its defaults are a distance of 600, a height of 150, and an angle of 345. `TopDownCamera` sits above a unit at a set `Rotation`. Its defaults are a distance of 1650, an angle of 304, a rotation of 90, and a height of 0. Both end when their scope ends, and a player has one follow camera at a time. Call `Keep` on the scope before starting one.

A cinematic's `Camera()` changes the camera of every person watching, as a player's does.

## Things to know

- The cursor's position does not follow a camera move, and the point (0, 0) and the top-right corner of the world are not places. The mouse keeps its last position on them.
- In a test, `Moonwell.Simulation` sends keys and clicks and reads a camera. See [Simulated tests](/moonwell/simulation/).

[Input and frames in the Moonwell guide](https://github.com/wc3-dev/moonwell/blob/v0.67.0/docs/guide/frames.md#mouse-keyboard-and-camera)
