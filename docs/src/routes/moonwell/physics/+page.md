---
title: Missiles and physics
description: Fire missiles that fly, arc, bounce, and hit, knock units back, and put up walls with Moonwell.Physics.
---

## Add the package

```xml
<PackageReference Include="Moonwell.Physics" Version="0.67.0" />
```

The types are in the `Moonwell` namespace. The package brings `Moonwell.Maths`, `Moonwell.Terrain`, and `Moonwell.Interactions` with it. A map that does not reference it carries none of its code. The [spell templates](/moonwell/spell-templates/) are built on it.

## Fire a missile

A missile is a class that inherits `Missile`. Set its numbers in the constructor and override what it does at a hit. `Fire` starts it above the unit, with the unit as its `Source`, in a scope that ends it.

```csharp
using Moonwell;

public sealed class Firebolt : Missile // a bolt that flies straight and burns the first enemy it meets
{
    public Firebolt()
    {
        Model = @"Abilities\Weapons\RedDragonBreath\RedDragonMissile.mdl";
        Speed = 900f;
        Radius = 24f;
        ImpactDamage = 75f;
        DamageKind = DamageKind.Fire;
    }

    public override bool CanHit(Actor other) => other is Unit unit && Source!.Owner.IsEnemy(unit.Owner);
}

caster.Fire(new Firebolt(), target, scope);        // at a unit
caster.Fire(new Firebolt(), x, y, scope);          // at a place
caster.Fire(new Firebolt(), x, y, z, scope);       // at a point in the air
```

A missile with `Arc` flies in an arc and lands on the mark. This one blasts what is near where it lands:

```csharp
public sealed class Shell : Missile
{
    public Shell()
    {
        Model = @"Abilities\Weapons\Mortar\MortarMissile.mdl";
        Speed = 700f;
        Arc = 0.35f;                // the game's Missile Arc: the peak is this times the distance
        UnitContact = Contact.None; // flies over units; only the ground stops it
        Components.Add(new Shadow());
    }

    public override void OnImpact(Impact impact)
    {
        foreach (var unit in Find.InRange<Unit>(impact.X, impact.Y, 200f, u => Source!.Owner.IsEnemy(u.Owner)))
        {
            Source!.Damage(unit, 60f, tag: this);
        }
    }
}
```

### Missile members

Every missile moves the same way: `Acceleration` (up to `MaxSpeed`), then `Gravity`, then the move. Set `Speed` or `Velocity` in the constructor.

| Member | Use |
| --- | --- |
| `Model`, `Scale`, `Tint(r, g, b, a)`, `AddEffect(model, height)` | How the missile looks. |
| `Speed`, `Velocity`, `Acceleration`, `MaxSpeed` | How fast it moves. |
| `Gravity` | Its own pull down. `Physics.Gravity` is 800 for everything else. With `Arc` the missile sets its own. |
| `Arc` | Makes it land on the mark. The peak is this times the distance above the line from launch to mark. |
| `Radius`, `Mass`, `Bounciness`, `Friction` | Its size (16 unless set), and how it bounces (0.5) and slows along the ground (200 a second). |
| `Duration`, `MaxDistance` | When it ends by itself. |
| `Source`, `ImpactDamage`, `DamageKind`, `AttackType` | Who it belongs to, and the damage it deals through `source.Damage` with the missile as the `Tag`. |
| `LaunchHeight` | How high above the unit `Fire` starts it, 60 unless set. |
| `ImpactModel`, `ImpactSound`, `Components` | Effects at a hit, and parts such as `Shadow` and `Homing`. |
| `CanHit(other)` | Override it to choose what the missile can hit. |
| `OnImpact(impact)`, `OnRest()`, `OnExpire()` | Reactions to a hit, to coming to rest, and to the end of its time. |

A missile with damage and no `Source` deals none. Neither does one whose `Source` was removed from the game before it lands, such as a dummy that expired. A development build reports each once for each class of missile. Give the lasting unit, the hero and not a dummy, as the `Source`.

`Homing { TurnRate }` is a component that steers the missile to its target. `Fire(missile, unit)` gives it the target. `Missile.Create(missile, x, y, z, scope, owner)` places one at rest.

```csharp
public sealed class Seeker : Missile
{
    public Seeker()
    {
        Speed = 500f;
        Components.Add(new Homing { TurnRate = 180f });
    }
}
```

### Contacts

A missile's contact with each kind of thing is a `Contact`: `None`, `Stop`, `Bounce`, `Pass`, and for ground and walls `Slide`.

| Member | Default |
| --- | --- |
| `UnitContact`, `GroundContact` | `Stop` |
| `DestructableContact`, `ItemContact`, `MissileContact`, `WallContact` | `None`, so they are not checked. |

A unit is met as an upright cylinder its collision size around and 3 times that tall, from the ground plus its fly height. A `Body` on the unit sets its own `Height`.

At a contact, the missile's `OnImpact` runs, and its components'. Then `OnStruck` of `IMissileTarget` runs on a unit, so the defender has the last word. Then the damage is dealt, and then the outcome. The `Impact` has `Kind`, `Other`, `Unit`, `X`, `Y`, `Z`, `Normal`, `Speed`, and `Contact`, which a reaction can change. `impact.Striker` is the missile that struck.

```csharp
public sealed class Shielded : UnitComponent, IMissileTarget
{
    public void OnStruck(Impact impact)
    {
        if (impact.Striker.Source != null && !Unit.Owner.IsEnemy(impact.Striker.Source.Owner)) return;
        impact.Contact = Contact.Bounce; // an enemy's missile bounces off
    }
}
```

A `Stop` ends the missile right after `OnImpact`, so what should outlast it is made on another scope, such as the ability's or `Game.Instance`.

### A toss that lands on its mark

An arc with `GroundContact = Bounce` keeps its sideways speed through the first bounce, so it comes to rest past the mark it was fired at. Set `VX = 0f; VY = 0f;` in `OnImpact` at the first ground contact, and it bounces on the spot and rests on the mark.

```csharp
public sealed class Orb : Missile
{
    private bool landed;

    public Orb()
    {
        GroundContact = Contact.Bounce;
        Bounciness = 0.6f;
    }

    public override void OnImpact(Impact impact)
    {
        if (impact.Kind == ImpactKind.Ground && !landed)
        {
            landed = true;
            VX = 0f;
            VY = 0f;
        }
    }

    public override void OnRest() => Game.Print("Rested");
}
```

A `Bounce` or `Slide` going along the ground loses its `Friction` a second, and rests where a slope's pull cannot move it. With `Friction = 0` it never slows. `Slide` and `Bounce` look the same at speed: against a wall, `Slide` bounces with its `Bounciness` of the speed into the wall until it meets the wall slower than 5. A missile that should slide along a wall from the first touch has `Bounciness = 0`.

## Knock units back

`target.Knockback(angle, distance, seconds)` moves a unit away and slows it to a stop. `unit.Push(vx, vy, vz)` gives it a velocity. A pushed unit keeps its order. It stops at trees, buildings, cliffs, walls, and a bridge's rail.

```csharp
target.Knockback(caster.AngleToPoint(target), 300f, 0.5f); // 300 away over half a second, slowing to a stop
heavy.Push(250f, 0f, 700f);
```

| Call | Use |
| --- | --- |
| `unit.Knockback(angle, distance, seconds)` | A push that carries the unit that far in that time. |
| `unit.Push(vx, vy, vz)` | Sets a velocity. |
| `unit.IsPushed()`, `unit.PushVelocity()`, `unit.StopPush()` | Read and end a push. |

A push slows by the unit's `Friction`, in the air too, 600 unless set. `Push(250f, 0f, 700f)` on a unit with `Friction = 400` carries it 78 along, even though it is up for 1.75 seconds. A long throw wants a fast push or a low `Friction`.

A unit's `Body` component sets how it is pushed. Add it in the unit class's constructor.

```csharp
[ObjectId("uOgr")]
public sealed class Ogre : Human.Units.Footman
{
    public Ogre()
    {
        Components.Add(new Body { Mass = 40f, Friction = 400f });
    }
}
```

`Mass` is how heavy it is, which shares out a collision's speed between it and what hit it. It is the unit's collision size unless set. `Height` is the cylinder's height. `Immovable = true` stops pushes. A structure is never pushed.

Implement `IPushTarget` on a unit component or a buff to react: `OnPushed(pusher)`, `OnSlammed(slam)`, and `OnGrounded(speed)`. An `OnPushed` that pushes its own unit calls itself again without end.

## Walls and ballistics

`Wall.Create(x1, y1, x2, y2, scope, height, bounciness)` puts up a wall that stops knockbacks and missiles whose `WallContact` is not `None`. It has `Height` and `Bounciness`, which can change. A wall does not push a missile: one moved into a resting missile goes into it.

```csharp
var wall = Wall.Create(0f, 0f, 400f, 0f, scope, height: 200f, bounciness: 0.5f);
Physics.Gravity = 600f;
```

`Ballistics.Velocity(from, to, speed, high, gravity, out velocity)` finds the velocity that lands a shot on a point, and `Ballistics.Speed(from, to, angle, gravity, out speed)` finds the speed for a given angle. They return false when the point cannot be reached.

## Things to know

- Everything runs on every machine. Reads are safe in `Local.For`. Firing, pushing, and every set are not.
- A bridge placed in the map is ground for missiles landing and units standing, until the bridge dies.
- A destructable is met as a cylinder, 64 around and 250 tall unless sized. Size it in the map class's constructor with `Physics.DestructableSize(typeId, radius, height)`.
- A test runs missiles, pushes, and walls on the ground the package reads, which is flat at 0 with no cliffs or hills. See [Simulated tests](/moonwell/simulation/).
- A ball rolling along a wall into a square or sharper corner on a hill comes to rest the moment it meets the second wall, without bouncing back.

[Physics and missiles in the Moonwell guide](https://github.com/wc3-dev/moonwell/blob/v0.67.0/docs/guide/simulation.md#physics-and-missiles)
