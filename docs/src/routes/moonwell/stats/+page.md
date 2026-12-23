---
title: Stats
description: Give units and players numbers with a base and modifiers, and use ready-made crit, evasion, block, resistance, and life steal with Moonwell.Stats.
---

## Stats in core

A stat is a number a unit or a player has: a base, then modifiers. Each modifier is held by a scope, which takes it off when the scope ends. The scope can be an item's `Item.Carry`, a buff, a talent, or the unit itself. Stats are in the core `Moonwell` package.

A stat is worked out in four stages: (base + flat) × (1 + percents / 100) × each multiplier + late flat. It is then held to its least and most, and rounded half up when it is whole. A base of 100 with +20 flat, +50% and +50%, ×1.5 and +10 late is (100 + 20) × 2 × 1.5 + 10 = 370.

```csharp
using Moonwell;

public static class Stats
{
    // A base, limits, and whole numbers are all optional: new Stat("Luck") is a plain number.
    public static readonly Stat Rage = new Stat("Rage", 0, least: 0, most: 100, whole: true);
}

public sealed class Frenzy : Buff
{
    public override void OnApply()
    {
        Unit.Modify(Stat.Damage, percent: 20, heldBy: this);
        Unit.Modify(Stat.MoveSpeed, percent: -30, heldBy: this);
    }
}
```

`Modify` returns the modifier, and its `End()` takes it off sooner. `Amount`, `Percent`, `Times`, and `Late` can be set afterwards, such as for a talent's rank, and the stat follows.

```csharp
hero.Modify(Stat.Damage, times: 1.5f, heldBy: scope); // a multiplier: each one multiplies
hero.Modify(Stat.MoveSpeed, late: 30, heldBy: scope); // a flat amount after the multipliers
var rage = hero.Get(Stats.Rage);
```

| Read | Gives |
| --- | --- |
| `Get(stat)` | The total. |
| `GetBase(stat)` | The base. |
| `GetBonus(stat)` | The total less the base, such as "bonus armor". |
| `Modifiers(stat)` | A copy of the stat's modifiers, so a loop may end them. |

Reading makes and stores nothing, so it may be done inside `Local.For`. `Stat.Named("Rage")` finds a stat by name. It finds a game or ready-made stat by its display name too, such as "Life" or "Crit chance". It gives null for a name it does not know, and for a stat of a package the map does not have.

### Bases

The base of a stat on a unit is the first of: the unit's own, its class's or type's, the stat's own.

```csharp
Stats.Rage.SetBase<Paladin>(20);   // every unit that came in as a Paladin, and the classes that inherit it
Stats.Rage.SetBase("Paladin", 20); // by text, as a data file gives it: an id or a class's name
hero.SetBase(Stats.Rage, 50);      // this unit
hero.AddBase(Stats.Rage, 5);       // the base plus an amount, for a tome or a level
```

When two classes have the same name, the name finds the map's own class before a standard one. `SetBase(typeId, value)` sets one for a type id, and `SetBases` takes a table of them, so a table of hundreds of types is one call at the start. A player has `SetBase`, `GetBase`, and `AddBase` too.

### Stacking

A modifier can name a group and a stacking rule. Within one unit, one stat, and one group:

```csharp
hero.Modify(Stat.Armor, 5, heldBy: scope, group: "Ring of Protection"); // two rings give 5, not 10
hero.Modify(Stat.Armor, 3, heldBy: scope, group: "Bleed", stacking: Stacking.PerSource, source: hero);
```

| Rule | What happens |
| --- | --- |
| `Strongest` | Only the modifier farthest from no change counts, and when it ends the next one counts. A group with no rule is this. |
| `Replace` | A new one ends the older ones of the group. |
| `PerSource` | As `Replace`, among those with the same `source`. |
| `Separate`, or no group | Every modifier adds up. |

A rule with no group is reported in development builds and ignored. `Stacking.Refresh` is for buffs only, and a modifier refuses it. `modifier.Counts` says whether a rule left a modifier out.

### Stats made from stats

`From` adds another stat's total times a number to the base. `Formula` is the general form: a function that reads stats on the same holder, with the stats it reads listed. Their results join the base, so percents scale them. `CappedBy` makes another stat's total the most.

```csharp
Stat.MaxLife.From(Stats.Rage, 10); // 10 most life for each point of rage
Stats.Dodge.Formula(read => read(Stat.Agility) / 10 + read(Stats.Luck), Stat.Agility, Stats.Luck);
CombatStats.CooldownReduction.Most = 40;
```

They are kept current: when a stat changes on a unit, every stat that reads it is worked out again there. A loop throws an `ArgumentException` when it is declared. `From`, `Formula`, and `CappedBy` last all game, so code that runs again each time passes a scope (`power.From(Stat.Strength, 2, scope)`) and the link ends with it.

### Knowing when a stat changes

Override `OnStatChanged(stat, before)` on a unit class or a unit component. A game or player component has `OnUnitStatChanged(unit, stat, before)` and `OnPlayerStatChanged(player, stat, before)`. It runs once for each change of a total, after the game has the new number, and not when the total did not change.

```csharp
public override void OnStatChanged(Stat stat, float before)
{
    if (stat == Stat.MaxLife && Get(stat) < before) { /* it dropped */ }
}
```

## The game's own stats

These stats are units' only, and change the unit in the game: `Damage`, `Armor`, `AttackSpeed`, `MaxLife`, `MaxMana`, `MoveSpeed`, `LifeRegen`, `ManaRegen`, `Strength`, `Agility`, `Intelligence`, and `AttackRange`.

- A map that names `Stat.Damage`, `Stat.Armor`, or `Stat.AttackSpeed` gets three abilities in its object data to carry the bonus.
- `Damage` and `Armor` show as the card's green bonus. `AttackSpeed` is in percent points, as an item's "+15% attack speed", with no base. A slow is a negative amount: `Modify(Stat.AttackSpeed, -50, heldBy: this)` halves the attack rate. The game stops at -80 and +400.
- `MoveSpeed` is held to the map's least and most speed, 150 to 400 unless its gameplay constants say otherwise.
- When a most life or most mana changes through a stat, the unit's current value keeps its percent of the most: 325 of 650 with +100 becomes 375 of 750. A unit alive keeps at least 1 life.
- A game stat is held at 0 or more, all but `AttackSpeed`, which goes down to -80. To allow a drain, lower the floor: `building.SetLeast(Stat.ManaRegen, null)` for one unit, or `Stat.Armor.Least = null` for every unit. `ResetLeast` puts it back. The game really drains at a regeneration below 0.

Giving a game stat a base makes Moonwell own that stat on the unit from then on. The base is Moonwell's number, the total goes to the game, and `Get` is Moonwell's total, not what the game shows. Until then the base is the game's number less Moonwell's part, so what the game changes meanwhile, such as a tome, stays.

```csharp
hero.SetBase(Stat.MaxLife, 800);     // this hero's most life is 800 plus its modifiers
Stat.MaxMana.SetBase<Paladin>(400);  // every Paladin
hero.AddBase(Stat.Armor, 2);         // on a stat not yet owned, starts from the game's present base
```

What a game item's own ability adds still shows in the game on top and is not in `Get`. A map with stats of its own gives its items Moonwell modifiers.

### One-time steps

A modifier is held and ends. A step is made once, on the number the unit has now, and rounded at once. A perk that cuts a unit's most life to 80% and a later one that gives it 12% back are two steps, and the second works on what the first left.

```csharp
hero.Step(Stat.MaxLife, times: 0.8f);                        // 101 becomes 81
hero.Step(Stat.MaxMana, amount: 50, keeping: Keeping.Gain);  // 50 more most mana, and the mana rises by 50
```

A step covers the stats the game keeps whole: the most life and mana, the attributes, and the damage. Armor, speeds, regeneration, and range are real numbers, so a step on them is refused and reported. Use `SetBase` or `AddBase`. `keeping` says what the unit's life or mana does:

| `Keeping` | 325 of 650, stepped to 750 | Stepped to 600 |
| --- | --- | --- |
| `Percent` (default) | 375 of 750 | 300 of 600 |
| `Amount` | 325 of 750 | 325 of 600 |
| `Gain` | 425 of 750 | 275 of 600 |

## Add the package

`Moonwell.Stats` adds the ready-made stats, on `CombatStats`. They act on every hit and heal, with no line in your map. The package needs `Moonwell.Damage`, which comes with it.

```xml
<PackageReference Include="Moonwell.Stats" Version="0.70.1" />
```

```csharp
CombatStats.CritChance.SetBase<Paladin>(15);         // a base for a type, as for any stat
hero.Modify(CombatStats.Evasion, 20, heldBy: scope); // 20% of attacks on the hero miss
hero.Modify(CombatStats.LifeSteal, 10, heldBy: scope); // a tenth of each attack's damage comes back as life
```

Percent stats are in percent points (20 is 20%) and roll with `Game.Random`, so every machine agrees. A chance of 0 never happens and 100 always does.

| `CombatStats` member | What it does | Base and limits |
| --- | --- | --- |
| `CritChance`, `CritDamage` | An attack the unit gives rolls the chance. A crit is the amount times crit damage over 100, and `IsCrit` is set. | `CritChance` 0 to 100. `CritDamage` base 200, 0 up. |
| `SpellCritChance` | The chance that spells and heals roll. It is the unit's `CritChance` until you give this stat a base. | 0 to 100 |
| `HitChance`, `Evasion` | An attack misses at 100 minus the attacker's hit chance plus the target's evasion, held to 0 to 100. A spell never misses. | `HitChance` base 100, 0 up. `Evasion` 0 to 100. |
| `Parry` | A melee attack from the front half of the target is parried, a miss with the text "parry". | 0 to 100 |
| `BlockChance`, `BlockAmount` | An attack is blocked at the chance, after armor, and loses up to the amount, written to `hit.Blocked`. | `BlockChance` 0 to 100. `BlockAmount` 0 up. |
| `AttackPower` | Added to each attack's amount, before armor. | None |
| `SpellPower` | Added to each spell hit's amount, times the hit's `power:` (1 unless the caller says). | None |
| `ArmorPenetration` | The target's armor is that many points lower for the hit, down to 0. | 0 up |
| `Resistance(kind)` | That percent off hits of the kind, after armor. Below 0 adds damage. One stat for each `DamageKind`. | Most 100 |
| `SpellPenetration` | The target's resistance is that many points lower for the hit. | 0 up |
| `AreaDamageReduction` | That percent off hits marked as an area's. | 0 to 100 |
| `Stagger`, `StaggerTime` | That percent of each hit taken is dealt instead over the seconds, in even ticks every half second. | `Stagger` 0 to 100. `StaggerTime` base 4, 0 up. |
| `LifeSteal`, `ManaLeech` | That percent of an attack's landed amount heals its source or is given to it as mana. | 0 up |
| `HealingBonus` | That percent more on the heals the unit gives. | -100 up |
| `CooldownReduction`, `ManaCostReduction` | That percent off the cooldown and mana cost of every ability the unit has. | 0 to 100 |
| `CastRange` | That percent more cast range on every ability of the unit. | -100 up |
| `CastSpeed` | The unit's cast point and backswing are divided by 1 plus cast speed over 100. | -90 up |
| `ExperienceGain`, `GoldBonus` | At a kill, adds that percent of the experience (to each hero) or the bounty (to the killer's player) the game gave. | -100 up |

`Stat.CrowdControlReduction` is in core and acts with no package. A crowd control buff put on the unit lasts that percent shorter.

### The order of a hit

For each hit the steps run in this order, each with its own roll. In each stage, the reactions of units and their components run before them.

1. Before armor, for an attack with a source: the miss (hit chance and evasion), then the parry. A missed or parried hit gets none of the steps below.
2. Before armor: attack power, or spell power for a spell, then the crit, then armor penetration.
3. After armor: resistance, area damage reduction, then block. Then the `OnUnitTaken` of your own components runs, and after it the [barriers](/moonwell/damage/#barriers) and stagger. Each works on what the one before left.
4. Landed: life steal and mana leech, on the landed amount, and the crit's text.

A heal's first stage takes the source's healing bonus, then its crit. The hits and heals the package makes itself, such as a staggered hit's ticks and life steal's heals, get none of the effects. A hit that started at 0 gets none either, and a hit with no source is never missed, parried, or crit.

One hit can have a crit chance of its own. Set `hit.CritChance` in a reaction of the unit: 100 is a sure crit and 0 is never one. To have spells crit apart from attacks, give `SpellCritChance` a base.

```csharp
public sealed class Blessing : UnitComponent, IDamageSource
{
    public void OnDealing(Hit hit) => hit.CritChance = 100f;
}
```

The package shows texts in the game's red for "miss", "parry", and a crit's amount. "block" shows when a block leaves nothing. `StatsSystem.ShowTexts = false` turns all of them off. To draw your own, turn them off and read the hit from a game component:

```csharp
public sealed class Texts : GameComponent, IDamageWatch
{
    public void OnUnitTaking(Hit hit)
    {
        if (hit.Missed)
        {
            hit.Target.PopText("Missed", Color.White);
        }
    }

    public void OnUnitHurt(Hit hit)
    {
        if (hit.IsCrit)
        {
            hit.Target.PopText((int)hit.Amount + "!", Color.Orange);
        }
        else if (hit.Blocked > 0f)
        {
            hit.Target.PopText("-" + (int)hit.Blocked, Color.Gray);
        }
    }
}
```

The package is added before the map's own components, so a component you add reads `Missed` already set. A parry is a miss too, so `Missed` is true for both.

### A shield of your own

`hit.Blocked` and `hit.Absorbed` are added to, not set. A shield that writes `Absorbed` in a unit's `OnTaken` runs before the package, so it takes its part before resistance and block. One that should take only what those left goes on a game component added after the package, in `OnUnitTaken`:

```csharp
public sealed class Ward : GameComponent, IDamageWatch
{
    public void OnUnitTaken(Hit hit)
    {
        var taken = hit.Amount < 25f ? hit.Amount : 25f;
        hit.Amount -= taken;
        hit.Absorbed += taken;
    }
}
```

### Ability stats

The cooldown, mana cost, cast range, and cast speed stats take effect from the ability's next cast. A cooldown that is already running is not touched. A number you set yourself (`ability.Cooldown = 12`) becomes the base the stat works on. It goes with the ability, so set it again after an ability is removed and given back.

### Experience and gold

The game's XP handicap does nothing for kills, so Moonwell adds the percent at the kill, as a whole number rounded half up, before any `OnKill` or `OnUnitDied` of your map runs. It acts on kills made by a hit that goes through the damage package, not on `Kill()`. Experience or gold you give yourself in `OnKill` is not multiplied.

## Scores

A score is a whole number for each player that the map counts itself, as a kill means something else in each map. `Kills[player]` reads it, 0 until counted, and `Set` sets it. A score is not saved by itself.

```csharp
public static readonly Score Kills = new Score("Kills");

public override void OnUnitDied(Unit dyingUnit, Unit? killerUnit)
{
    if (killerUnit != null && killerUnit.Owner.IsEnemy(dyingUnit.Owner))
    {
        Kills.Add(killerUnit.Owner, 1);
    }
}
```

## Saving stats

A `StatSet` names the stats a save keeps, in a fixed order. `set.Save(unit)` gives a `List<float>` for a `[Saved]` member of a save class, and `set.Restore(unit, list)` puts it back on a unit. A player has the same two.

```csharp
public static readonly StatSet Kept = new StatSet(Stat.MaxLife, Stats.Rage);

public sealed class HeroSave : SaveGame
{
    [Saved(1)] public int HeroType;
    [Saved(2)] public List<float> Stats = new();
}

var save = new HeroSave { HeroType = hero.TypeId, Stats = Stats.Kept.Save(hero) };
Stats.Kept.Restore(newHero, loaded.Stats);
```

- For each stat the list holds six numbers: whether the holder has a base of its own, that base, and the totals of the modifiers the holder itself holds, for flat, percent, multiplier, and late flat.
- Modifiers held by an item, a buff, or a talent are not saved. They come back when the map gives those back.
- A list that does not fit the set restores what fits and never throws. Add a stat to the end of a set only, and never reorder one.
- A stat takes 24 bytes in the save, so a save of more than two stats is typed in parts if a player types it.

## Things to know

- The game's own Evasion, crit, and bash send no event, so they stay outside the stats. A missed hit still gets a poison or a bash from the game.
- The game's own heals send no event, so healing bonus and a heal's crit work on `healer.Heal(...)` only.
- Setting a type's base, or a stat's `Least` or `Most`, after units exist announces nothing. A unit takes it at the stat's next change.
- A game stat on a player does not exist: a player takes no game stat.
