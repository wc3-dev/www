---
title: "1.30.3"
description: "Warcraft III The Frozen Throne patch notes for 1.30.3, released January 4, 2019."
---

## Bug Fixes

- Damage mitigated by Hardened Skin will now correctly be reduced to 3 at a minimum, up from 1
- The second pulse from the Taunt ability will no longer fire if the Mountain Giant is dead or affected by ability disabling effects

## Known Issues

- Potentially fixed Arranged Teams to work with port forwarding (due to technology constraints this can only be tested on Live)
- We are still homing in on the root cause for desyncs. Cached data results in mismatches when switching between game types - like playing a custom game and then playing ladder. Restart the game when switching between game types to lower your risk of disconnects (we’ve also seen the caching issues between some custom maps).\]

## Balance Updates

### Hero Balance Changes

#### [Keeper of the Grove](<https://liquipedia.net/warcraft/Keeper_of_the_Grove>)

- Entangling Roots
  - <span class="patch-change-nerf" aria-label="Nerf">−</span> Cast range decreased from 800 to 600

<table>
<tbody><tr>
<td><i>Developer Notes:</i>
<p>Entangling Roots is of high utility to the Keeper’s kit. This change is intended to add a bit more risk to its use without reducing its effectiveness. The spell now has the same range as the Keepers auto attack, which should increase the opportunity for counterplay.
</p>
</td></tr></tbody></table>

#### [Goblin Alchemist](<https://liquipedia.net/warcraft/Goblin_Alchemist>)

- Acid Bomb
  - <span class="patch-change-nerf" aria-label="Nerf">−</span> Level 1: Decrease primary damage from 8 to 6 per second (Total damage 120 to 90; Secondary damage 5 to 4 per second)
  - <span class="patch-change-nerf" aria-label="Nerf">−</span> Level 2: Decrease primary damage from 13 to 11 per second (Total damage 195 to 165; Secondary damage 8.5 to 7 per second)
  - <span class="patch-change-nerf" aria-label="Nerf">−</span> Level 3: Decrease primary damage from 18 to 17 per second (Total damage 270 to 255; Secondary damage 12 to 11 per second)

<table>
<tbody><tr>
<td><i>Developer Notes:</i>
<p>Alchemist provides awesome AoE healing, has high hit points, is powerful enough to pick off units, and debuffs opponents effectively. Heroes generally shouldn’t check every box for potential roles… Reducing Acid Bomb’s single target damage better focuses him in a support role - recent tweaks to Healing Spray cemented him as a great alternative healer for any race, and those effects have been positive to gameplay.
</p>
</td></tr></tbody></table>

### Human Balance Changes

#### [Footman](<https://liquipedia.net/warcraft/Footman>)

- Defend
  - <span class="patch-change-buff" aria-label="Buff">+</span> Piercing damage reduction increased from 50% to 65%. The in game tooltip will show this as 50% damage taken to 35%.

<table>
<tbody><tr>
<td><i>Developer Notes:</i>
<p>There has been a drop off in the use of Defend after changes with the 1.30 balance update. This change is intended to restore usage. Its original behavior relied on RNG rather than a flat damage modifier. We anticipate there may need to be adjustments to the percentage, so we will be keeping an active eye on how the new Defend performs.
</p>
</td></tr></tbody></table>

### Night Elf Balance Changes

#### [Mountain Giant](<https://liquipedia.net/warcraft/Mountain_Giant>)

- Base Stats
  - <span class="patch-change-nerf" aria-label="Nerf">−</span> Food cost increased from 6 to 7
  - <span class="patch-change-nerf" aria-label="Nerf">−</span> Cargo size increased from 2 to 4

<table>
<tbody><tr>
<td><i>Developer Notes:</i>
<p>Mountain Giants are imposing, disruptive, heavy tanks with great siege potential. That potential becomes absolute in large packs. They were never intended to be a massed unit. Increasing food cost will make adding additional giants past the first few cut more heavily into a player’s army makeup as well as push them into higher upkeep faster. Additionally by increasing cargo size they will match the Siege Engine, a fellow high durability siege damage unit.
</p>
</td></tr></tbody></table>

#### [Glaive Thrower](<https://liquipedia.net/warcraft/Glaive_Thrower>)

- Vorpal Blades

<table>
<tbody><tr>
<td><i>Developer Notes:</i>
<p>The Vorpal Blades upgrade has been bugged for some time:
</p>
<ul><li>The main target of the Glaive Thrower always takes full damage</li>
<li>The area of effect from the Glaives changes from a circle into a line</li>
<li>Glaives can kill trees</li></ul>
<p><br />
The main target takes full damage, as if the projectile were a homing shot, but the Glaive doesn’t follow said target. Instead it hits the ground like it missed, and does line damage where it impacts. If we fix Vorpal Glaive to adhere to reduced damage of siege weapons to units, then researching the upgrade feels like a nerf when it exchanges radial damage for line damage.
</p><p>We want to address these issues by having the projectile correctly track and impact the main target of the Glaive Thrower. This embraces a distinctive behavior from other siege weapons, helping with our goal of pushing each race to have their own identity. We hope to have Glaives tracking their targets and ready for the next balance patch – though the updates are not included in this PTR.
</p>
</td></tr></tbody></table>

## External Links

- [Patch Notes](<https://us.forums.blizzard.com/en/warcraft3/t/1-30-3-patch-notes/2647>).

Adapted from [Liquipedia Warcraft](<https://liquipedia.net/warcraft/index.php?title=Patch_1.30.3&oldid=436845>) ([contributors](<https://liquipedia.net/warcraft/index.php?title=Patch_1.30.3&action=history>)) under [CC BY-SA 3.0](<https://creativecommons.org/licenses/by-sa/3.0/>).
