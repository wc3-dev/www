---
title: Damage & Healing
description: React to each stage of a hit or heal, deal damage from code, and give units barriers with Moonwell.Damage.
---

## What core gives you

The core `Moonwell` package has `OnDamaged` and `OnDealtDamage` on units and unit components, and `OnUnitDamaged` on game and player components. They run after armor and expose `Damage.Amount`. That is enough for a damage meter or a simple on-hit effect.

Use `source.Damage(target, amount)` to deal damage from code. It deals magic damage of the spells attack type unless you pass other values.

```csharp
caster.Damage(target, 75f);
caster.Damage(target, 40f, DamageKind.Fire, tag: "Ember");
```

The reactions run inside the call. It returns the damage they saw, or null when the game dealt nothing. In a unit's own class, write `this.Damage(target, 10f)`. A bare `Damage(...)` there is MW0050.

`healer.Heal(target, amount)` heals from code and credits the healer. It returns the `Heal`, or null when the target is dead or gone or the amount is 0 or less.

## Add the package

`Moonwell.Damage` adds the stages before and after armor, the lethal stage, the stages of a heal, and barriers. Use the same version as the other Moonwell packages in the project.

```xml
<PackageReference Include="Moonwell.Damage" Version="0.70.1" />
```

Its types are in the `Moonwell` namespace. The build starts the package when the map's code uses one of them.

## Stages of a hit

Reactions come through interfaces. Implement one on a unit class, a unit component, or a buff, and write the methods you need as public methods.

```csharp
using Moonwell;

public sealed class Shield : Buff, IDamageTarget
{
    public void OnTaken(Hit hit)
    {
        hit.Amount *= 0.5f;
    }
}
```

| Stage | When | `IDamageSource` | `IDamageTarget` | `IDamageWatch` |
| --- | --- | --- | --- | --- |
| Before armor | The hit starts | `OnDealing` | `OnTaking` | `OnUnitTaking` |
| After armor | Armor has counted | `OnDealt` | `OnTaken` | `OnUnitTaken` |
| Lethal | The hit would kill | `OnKilling` | `OnDying` | `OnUnitDying` |
| Landed | The life has dropped | `OnLanded` | `OnHurt` | `OnUnitHurt` |
| Burst | Once for all the hits a source landed in that moment | `OnBurst` | None | `OnUnitBurst` |

`IDamageWatch` goes on a game or player component. In each stage the source and its components run first, then the target and its components, then game components, then the target's player and the source's player. The burst runs for the source's player only.

Armor cuts `DamageKind.Normal`, the kind attacks deal. Magic from `source.Damage` is not cut.

### What a reaction can change

| Member of `Hit` | Use |
| --- | --- |
| `Amount`, `Original` | The current amount and the amount the hit started with. Change `Amount` before or after armor, or in the lethal stage. |
| `DamageKind`, `AttackType`, `DefenseType`, `WeaponSound`, `Armor` | Change these before armor. `DefenseType` and `Armor` apply to this hit only. |
| `Source`, `Target`, `Tag`, `Power`, `IsArea` | Who dealt and took the hit, and the context passed to `Damage(...)`. `Source` can be null. |
| `IsAttack`, `IsSpell`, `IsMelee`, `IsRanged`, `IsCode` | What kind of hit it is. |
| `IsCrit`, `Blocked`, `Absorbed` | Marks and amounts for your own reactions, texts, and bars. |
| `CritChance` | With [Stats](/moonwell/stats/), a crit chance for this hit alone. 100 is a sure crit, 0 is never one, and null leaves it to the unit's stat. |
| `Miss(text)`, `Missed` | Turn the hit into a miss before armor. Later stages do not run for it. |
| `Spare(life)` | Keep the target alive in the lethal stage. |
| `Killed` | In the landed stage, whether this hit killed the target. |

A cheat-death effect uses the lethal stage.

```csharp
using Moonwell;

public sealed class LastStand : UnitComponent, IDamageTarget
{
    private bool used;

    public void OnDying(Hit hit)
    {
        if (used) return;
        used = true;
        hit.Spare(life: 50f);
    }
}
```

### Hits made by reactions

A hit made while a reaction runs belongs to the hit it reacted to. A chain ends at `Hit.MaxChain` hits, 8 by default and 16 at most, so two units that hit each other back cannot loop forever. A call to `Damage` beyond the cap throws and ends that reaction.

## Healing

With the package, `healer.Heal(target, amount)` runs two stages.

| Stage | `IHealSource` | `IHealTarget` | `IHealWatch` |
| --- | --- | --- | --- |
| Before the life is set | `OnHealing` | `OnReceiving` | `OnUnitReceiving` |
| After the life is set | `OnHealed` | `OnReceived` | `OnUnitReceived` |

Change `heal.Amount` in the first stage. Read `heal.Done` and `heal.Over` in the second for the life restored and the part that did not fit.

```csharp
var heal = healer.Heal(target, 120f, tag: "Mending");
if (heal != null)
{
    Game.Print("Healed " + heal.Done + ", overheal " + heal.Over);
}
```

`unit.Life += 10f` and the game's own heals run no heal reactions.

## Barriers

A barrier absorbs damage before it reaches the unit's life. `AddBarrier` gives a unit one and returns the `Barrier`, with `Left` and `End()`. It ends with the scope that holds it, after its seconds, or when nothing is left.

```csharp
var shield = unit.AddBarrier(200f, heldBy: scope, seconds: 8f);
```

Barriers take what is left of a hit after armor and after every after-armor reaction, your own `OnUnitTaken` included. The one that ends soonest goes first. Read `hit.Absorbed` and the final amount in the landed stage.

| Member of `Barrier` | Use |
| --- | --- |
| `Left`, `Capacity` | What it has left, and the most it holds. Setting `Capacity` grows or shrinks it, and 0 ends it. |
| `Refill(amount)` | Gives it up to that much back, never past `Capacity`. |
| `Recharges` | Keeps a used-up barrier at 0, ready for `Refill`, instead of ending it. |
| `OnlyKind(kind)`, `Filter` | Has it take only some hits. The others go on to the next barrier and then to the life. |

```csharp
var ward = unit.AddBarrier(200f, heldBy: scope).OnlyKind(DamageKind.Magic);
ward.Recharges = true;
ward.Refill(10f); // a tick out of combat, also from 0
```

`unit.Get(Barrier.Total)` is what all of a unit's barriers have left. It is a [stat](/moonwell/stats/), so `OnStatChanged` and a bar can follow it. Do not set its base yourself.

## Things to know

- The game's own Evasion sends no event, so the package cannot see those misses.
- A game effect such as a poison or bash still lands on a hit you turned into a miss.
- MW0036 reports a reaction the package would never call, such as one that is not public or has the wrong parameter.
- Crits, evasion, block, resistance, and life steal are ready-made in [`Moonwell.Stats`](/moonwell/stats/), which builds on this package and is still in development.
