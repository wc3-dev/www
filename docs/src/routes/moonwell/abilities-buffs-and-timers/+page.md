---
title: Abilities, Buffs & Timers
description: React to ability casts, apply buffs, and tie timers and effects to Moonwell scopes.
---

## Abilities and casts

Derive from a standard ability to reuse its button, targeting, mana cost, and cooldown. Configure its object fields in the constructor and override reactions for your gameplay logic.

| Ability hook | When it runs |
| --- | --- |
| `OnCasting(Cast cast)` | The caster starts the cast. Use `cast.Refuse(message)` here to stop it before mana and cooldown are spent. |
| `OnCast(Cast cast)` | The spell takes effect. |
| `OnFinished(Cast cast)` | The spell reaches its finish. An interrupted spell ends without this hook. |
| `OnLearned()`, `OnLost()` | Set up and clean up behavior tied to learning or losing the ability. |

A `Cast` gives you `Caster`, an optional unit `Target`, `X`, `Y`, and `Level`. Use `cast.Ended` for cleanup after a cast ends and read `TookEffect` and `RanToEnd` there. If a timer should stop when a channel ends, put it on the cast with `cast.Every(...)`.

Read the class's declared numbers from `Default`. For example, `Default.Damage[cast.Level]` is the declared damage at the level of the cast.

### Retrieving an ability on a unit

`unit.AbilityOf<T>()` gets the ability wrapper. Use `HasAbility<T>()` when you need to check whether the unit has it. `unit.Abilities` lists the unit's current abilities.

- `CooldownLeft` reads the time remaining. Use `StartCooldown(seconds)` or `ResetCooldown()` to change the active cooldown.
- `Cooldown`, `ManaCost`, and `Range` read and set this unit's values at the ability's current level. The declared `Default.Cooldown`, `Default.ManaCost`, and other object fields configure the ability type.
- `CanTarget(target)` checks the ability's target list. Check readiness separately with `unit.CanCast<T>()`.
- `Disable()` greys the button and stops the ability from being cast until `Enable()`.

### Ordering and casting from code

`unit.Order<T>()`, `unit.OrderAt<T>(x, y)`, and `unit.OrderOn<T>(target)` order a unit to cast its own ability. Pick the one that fits the ability's target. They return false when the unit lacks the ability or the game refuses the order.

`unit.CastOn<T>(target, scope)` and `unit.CastAt<T>(x, y, scope)` cast a real spell through a hidden dummy. The unit does not need the ability and spends no mana, and the spell's damage and kills are credited to it. A spell the game aims at a unit only, such as Storm Bolt, needs `CastOn`. `CastAt` of one returns false.

## Buffs

A scripted buff inherits `Buff`. Apply it in the game with `unit.Apply(new Burn(), source: caster)`. Override `OnApply`, `OnTick`, and `OnExpire` for application, periodic work, and expiration. Use `OnRemoved` for cleanup whenever the buff ends.

```csharp
using Moonwell;

public sealed class Burn : Buff
{
    public Burn()
    {
        Duration = 5f;
        Tick = 1f;
        IsHarmful = true;
    }

    public override void OnTick()
    {
        Source?.Damage(Unit, 10f);
    }
}
```

For a scripted buff that shows a Warcraft III buff icon, derive from a standard buff and declare its object ID and hidden carrier ability ID, for example `[ObjectId("B001", Carrier = "A002")]`.

A buff listed by a spell, such as with `Default.Buffs.Set<Frozen>()`, follows a different path. The game applies and removes it and Moonwell runs the buff class's reactions. Give that class a parameterless constructor and let the spell and game govern duration, stacking, and death behavior. Use a separate class for a buff you put on a unit with `Apply`. MW0051 checks this distinction.

### Applying and stacking buffs

| Setting | Meaning |
| --- | --- |
| `Duration` | Seconds before a scripted buff expires. `0f` keeps it until removed or its lifetime ends. |
| `Tick` | Seconds between ticks. `0f` disables ticks. |
| `EndsOnDeath` | Defaults to true for scripted buffs. |
| `Stacking.Refresh` | Refreshes the existing instance with the new duration and source. Its other state stays intact. The application hook runs again. |
| `Stacking.Replace` | Ends the old instance and puts the new one on. |
| `Stacking.Separate` | Keeps an independent instance for every apply. |
| `Stacking.PerSource` | Keeps one instance per source and refreshes within that source. |
| `Stacking.Strongest` | Uses the strongest outstanding application and falls back when it ends. Set `Strength` in the buff's constructor. |

Mark a buff with `IsHarmful` or `IsCrowdControl` in its constructor. `Stat.CrowdControlReduction` shortens crowd control buffs on the unit that has it.

Pass `seconds:` to set the length for one application, as in `unit.Apply(new Burn(), caster, seconds: 2f)`. It takes the place of the class's `Duration`, and 0 keeps the buff until it is removed.

A buff's `Source` is null once that unit has left the game, so check it before use.

`Apply` returns the buff instance on the unit, which may be an existing instance. You can end that instance directly or use `unit.Remove<T>()` to remove the first matching buff. Use `heldBy: scope` to tie an application to an additional lifetime.

The game's own dispels and spell immunity do not affect a buff put on with `Apply`. To remove the game's buffs from code, use `unit.RemoveGameBuffs(GameBuffs.Positive | GameBuffs.Magic)`.

### Stuns, roots, and disarms

`unit.Stun(seconds)`, `unit.Root(seconds)`, and `unit.Disarm(seconds)` hold a unit from code. Each takes an optional source and `heldBy:` scope. A stunned unit does nothing. A rooted unit can still attack and cast. A disarmed unit cannot attack. Several stuns do not add up, and the unit is held until the last one ends.

`unit.IsStunned` is true for a stun of yours, a stun of the game's such as Storm Bolt's, and a sleeping unit.

```csharp
target.Stun(2f, caster);
target.Root(3f, caster, heldBy: cast);
```

## Timers and scopes

Schedule a timer on the scope that should control its lifetime:

```csharp
Game.Instance.After(30f, () => Game.Print("Respawned."));
cast.Every(0.5f, () => cast.Caster.Damage(cast.Target!, 10f));
```

`After` runs once after a nonnegative delay. `Every` repeats at a strictly positive interval. Both return a `Timer`. Call `End()` to cancel it early or read `Remaining` for the seconds until it is next due.

A `Scope` holds children and ends them when it ends. Actors, components, abilities, and casts provide scopes. In a component, `After(...)` or `Every(...)` uses that component's scope. When passing work to a helper, pass a `Scope` explicitly so the helper knows how long its work should last.

An ability's scope can outlive a particular cast. Use the cast's scope for a channel and a game or round scope for work that needs to survive a unit's removal. To give a round its own lifetime, attach a game component and call `End()` on that component when the round finishes.

### Steps in sequence

Use `Run` for steps that follow each other, such as a boss's phases. It plays a method that returns `IEnumerable<Wait>` and returns a `Sequence` you can end early.

```csharp
using System.Collections.Generic;
using Moonwell;

public sealed class Opening : GameComponent
{
    public override void OnGameStart() => Run(Steps());

    private IEnumerable<Wait> Steps()
    {
        Game.Print("The gates open in ten seconds.");
        yield return Wait.Seconds(10f);
        Game.Print("The gates are open.");
    }
}
```

### Creation-order tie-breaking

Moonwell orders timers by due time rounded to whole milliseconds. Timers due in the same millisecond run in creation order, including repeating timers. A timer that schedules `After(0f, action)` runs that action in the same instant. A repeating timer does not drift.
