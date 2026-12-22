---
title: Camera
description: Move, limit, and shake each player's camera, follow a unit, and find where a place is on the screen with Moonwell.Camera.
---

## Add the package

```xml
<PackageReference Include="Moonwell.Camera" Version="0.70.0" />
```

The types are in the `Moonwell` namespace. `player.Camera()` is that player's camera.

## Move and read a camera

Changing a camera is safe anywhere and moves only that player's. A camera read gives this machine's camera, whichever player's it is read from, so read it inside `Local.For`.

```csharp
player.Camera().Apply(CameraSetup.Create(0f, 0f, distance: 1200f), 2f);
player.Camera().SetAngleOfAttack(360f - 40f);
player.Camera().Keep(aiming);
```

| Member | Use |
| --- | --- |
| `PanTo(x, y, seconds)`, `GlideTo(x, y)` | Pans to a place, over the seconds given or at the game's own glide. |
| `SetDistance`, `SetAngleOfAttack`, `SetRotation`, `SetRoll`, `SetFieldOfView`, `SetFarZ`, `SetZOffset` | Change one value, over the seconds given or at once. |
| `Target`, `Eye`, `Distance`, `AngleOfAttack`, `Rotation`, `Roll`, `FieldOfView`, `FarZ`, `ZOffset` | Read the camera. A read right after a pan still gives the old place. |
| `Follow(unit)`, `StopFollowing()` | Keep the camera on a unit. |
| `Apply(setup, seconds)` | Moves to a `CameraSetup`. |
| `Reset(seconds)` | Puts the camera back to the game's own. |
| `SetBounds(bounds)`, `ResetBounds()` | Limit where the camera can go to a `Bounds`. |
| `LockZoom`, `UnlockZoom`, `LockRotation`, `UnlockRotation` | Stop the player's own input from changing the camera, and give it back. |
| `Shake(strength, seconds)`, `StopShake()` | Shake the camera. 1 is gentle and 5 is strong. Not for `Local.For`. |
| `PlayModel(path)` | Plays a camera path from a model. |
| `Keep(scope)` | Puts the camera back as it was when the scope ends. Call it outside `Local.For`, and before the code moves the camera. Locks, bounds, and a shake are not kept. |

The angle of attack is in degrees and counts from 360, level, down to 270, straight down. The game's own view is 304. Forty degrees down is `360f - 40f`. An angle from 0 to 180 puts the eye under the ground, so a development build reports one from 30 to 150.

### Camera setups

`CameraSetup.Named("Intro")` is a camera placed in World Editor. The build checks the name. `CameraSetup.Create(x, y, ...)` makes one in code: the values you give are set, and the rest keep the game's.

## Follow cameras

```csharp
ThirdPersonCamera.Start(player, hero, aiming);
TopDownCamera.Start(player, hero, aiming, distance: 1800f);
```

`ThirdPersonCamera` sits behind a unit and turns with it. Its defaults are a distance of 600, a height of 150, and an angle of 345. `TopDownCamera` sits above a unit at a set `Rotation`. Its defaults are a distance of 1650, an angle of 304, a rotation of 90, and a height of 0. Both end when their scope ends or their unit leaves the game, and a player has one follow camera at a time. Call `Keep` on the scope before starting one.

## Where a place is on the screen

`WorldToScreen` gives the point on this machine's screen where a place in the world is drawn, in the units [frames](/moonwell/frames/) use. It returns false when the place is out of view. Read it inside `Local.For`.

```csharp
Local.For(player, () =>
{
    if (player.Camera().WorldToScreen(hero.X, hero.Y, 100f, out var point))
    {
        player.Print("The hero is at " + point.X + ", " + point.Y);
    }
});
```

The third number is the height of the place in the world, so add the ground's height under a unit on a hill.

## Things to know

- A cinematic's `Camera()` changes the camera of every person watching, as a player's does.
- In a test, `sim.CameraOf(player)` reads a player's camera. See [Simulated tests](/moonwell/simulation/#input-and-cameras).
