---
title: Actors, Components & Reactions
description: Wrap game objects, attach reusable state, and respond to events in Moonwell.
---

## Actors

`Game`, `Player`, `Unit`, `Item`, and `Destructable` are actors. `Hero` is a unit. You can attach components to each actor and use it as a lifetime scope.

### Declared classes are runtime instances

When Moonwell creates or wraps a unit of a registered type, it uses that type's C# class. For example, `Unit.Create<Champion>(...)` returns a `Champion`, and its overrides run for that unit in the game. If the game later transforms the unit, `TypeId` reflects its current type and `OnTypeChanged` runs. The original C# instance and its components still handle its reactions.

### Creating and wrapping actors

Create game objects with `Unit.Create<T>(player, x, y, scope)`, `Item.Create<T>(x, y, scope)`, or `Destructable.Create<T>(x, y, scope)`. Wherever a place is asked for, you can give x and y or a `Vector2`. You can use `Game.Instance` for a game-long lifetime or a shorter scope for a temporary object. A unit's `Owner` property is the Warcraft III player. Its `Parent` is the scope that controls its lifetime.

Given an existing game handle, use `Unit.Of(handle)`, `Item.Of(handle)`, or `Destructable.Of(handle)`. Moonwell can create and initialize the wrapper on first use, so do this in synchronized code.

## Components

| Base class | Attach to |
| --- | --- |
| `GameComponent` | `Game.Instance` |
| `PlayerComponent` | A `Player` |
| `UnitComponent` | A `Unit` or `Hero` |
| `ItemComponent` | An `Item` |
| `DestructableComponent` | A `Destructable` |

### Attaching components

Create a fresh component for each actor. Add starting components in the object's constructor with `Components.Add(new KillCounter())`, or add one while the game runs with `unit.Add(new KillCounter())`.

```csharp
using Moonwell;

public sealed class KillCounter : UnitComponent
{
    private int kills;

    public override void OnKill(Unit killedUnit)
    {
        kills++;
        Unit.Owner.Print("Kills: " + kills);
    }
}
```

Map settings also accept `PlayerComponents.Add(() => new PlayerRules())`. Each factory creates a new component for its player.

### Querying and removing components

Use `actor.Get<T>()` for the first attached match, `GetAll<T>()` for a list in attachment order, or `Has<T>()` for a check. `Remove<T>()` ends the first matching component. `RemoveAll<T>()` ends all matching components and returns their count. When you need to remove a particular instance, use `actor.Remove(component)` or `component.End()`.

### Component lifecycle hooks

`OnAdded` can read `Actor` or the typed property such as `Unit`. Use `OnRemoved` to clean up. Both are `protected`, so write `protected override void OnAdded()`. `HasEnded` becomes true after the end finishes. A component ends with its actor and can also be held by a shorter-lived scope with `heldBy:`.

For an item that grants a component while carried, use `carrierUnit.Add(new Haste(), heldBy: Carry)` inside that item's `OnPickedUp`. The carried item's scope handles cleanup. Removing by type in `OnDropped` can take the gift of a different item, because `Remove<T>()` takes the first of the class.

## Reactions

Override the hook on the object or component. Moonwell calls it when the event occurs. Share logic through an ordinary method the hook calls.

| Reaction | Where to override it |
| --- | --- |
| `OnGameStart()` | Game or player component. |
| `OnDawn()`, `OnDusk()`, `OnGameLoaded()` | Game component. |
| `OnCreated()` | Unit, hero, item, or destructable. This hook is protected. |
| `OnUnitCreated(Unit createdUnit)` | Game or player component. |
| `OnDamaged(Damage damage)`, `OnDealtDamage(Damage damage)` | Unit, hero, or unit component. Buffs are unit components. |
| `OnDeath(Unit? killerUnit)`, `OnKill(Unit killedUnit)` | Unit, hero, or unit component. |
| `OnUnitDamaged(Damage damage)`, `OnUnitDied(Unit dyingUnit, Unit? killerUnit)` | Game or player component. |
| `OnAttacking(Unit target)`, `OnAttacked(Unit attacker)` | Unit, hero, or unit component. An attack starts, before its damage. |
| `OnOrdered(Order order)` | Unit, hero, or unit component. Call `order.Cancel()` to refuse the order. |
| `OnLevelUp(int reachedLevel)`, `OnSkillLearned(Ability learnedAbility)`, `OnRevived()` | Hero or a unit component on a hero. |
| `OnDeath()`, `OnRestored()` | Destructable or destructable component. |
| `OnCast(Cast cast)` | Ability, unit, hero, or unit component. |
| `OnUnitCast(Cast cast)` | Game or player component. |
| `OnPickedUp(Unit carrierUnit)`, `OnDropped(Unit carrierUnit)` | Item or item component. |
| `OnItemUsed(Item item)` | Unit, hero, or unit component. |
| `OnItemPickedUp(Unit pickingUnit, Item pickedItem)`, `OnItemDropped(Unit droppingUnit, Item droppedItem)` | Game or player component. |

A hook needs `override`, and only Moonwell calls it. A hook written without `override` is MW0041 and a direct call is MW0047.

### Dispatch order

For events delivered to all these layers, the affected object's hook runs first, followed by its attached components in order, then game components, then components of the players the event concerns. A game component can react to events for the whole map. For damage and death, player components can hear the victim's side and then the source or killer's side. Cast events go to the caster's player.

The core damage hooks run after armor and expose `Damage.Amount`. For reactions at distinct damage stages, use [`Moonwell.Damage`](/moonwell/damage/). Reactions can trigger other reactions synchronously. An exception in one is reported with its source location and Moonwell continues dispatching.

A unit's death and the end of its lifetime are separate. A corpse can still exist after death, and its removal ends the unit's scope. Put a respawn timer on a longer-lived scope, such as `Game.Instance`.

## Moving and ordering units

| Call | What it does |
| --- | --- |
| `unit.OrderAt(Orders.Move, x, y)` | Orders the unit to walk there. |
| `unit.Teleport(x, y)` | Moves the unit at once through the game's pathing and ends its order. |
| `unit.PlaceAt(x, y)` | Moves the unit at once with no pathing and keeps its order. |
| `unit.OrderOn(Orders.Attack, target)` | Orders the unit to act on a target. |
| `unit.QueueAt(Orders.Move, x, y)` | Puts an order last in the unit's queue, as Shift does. `Queue` and `QueueOn` take no target and a target. `QueueAt<T>(x, y)` queues a cast of the unit's own ability. |
| `unit.Stop()` | Ends what the unit is doing. |
| `item.PlaceAt(x, y)` | Moves an item to a pathable spot. |

`unit.Position` gives a unit's place as a `Vector2`.

A unit, item, or destructable that has left the game still answers. It gives 0, false, or nothing for what it could do, such as its life, orders, and inventory, and its last value for what it was, such as its name, type, owner, and place. Changing it does nothing. Check `IsGone` when that matters.
