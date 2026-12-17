---
title: "1.17"
description: "Warcraft III The Frozen Throne patch notes for 1.17, released September 20, 2004."
---

## Features

- Two new Neutral Heroes, the [Firelord](<https://liquipedia.net/warcraft/Firelord>) and the [Goblin Alchemist](<https://liquipedia.net/warcraft/Goblin_Alchemist>), have been added to the game. For further information on these exciting new Heroes and a listing of their abilities, visit [http://www.battle.net/war3](<http://www.battle.net/war3>).
- A "Profile" button has been added to the Battle.net toolbar. You can now look at your profile from the Battle.net news page without ever entering chat.
- Replays now display their version number in the Replay selection screen.
- Designating a new clan chieftain now includes a confirmation dialogue.
- 9 maps from our Bonus Map program including:
  - (8) Funny Bunny's Egg Hunt
  - [(8) Shamrock Reef](<https://liquipedia.net/warcraft/index.php?title=Shamrock_Reef&action=edit&redlink=1>)
  - [(8) Dragon Falls](<https://liquipedia.net/warcraft/Dragon_Falls>)
  - [(8) Deadlock](<https://liquipedia.net/warcraft/Deadlock>)
  - [(8) Gold Rush](<https://liquipedia.net/warcraft/Gold_Rush>)
  - [(8) Slalom](<https://liquipedia.net/warcraft/index.php?title=Slalom&action=edit&redlink=1>)
  - [(8) Copper Canyon](<https://liquipedia.net/warcraft/Copper_Canyon>)
  - [(8) Rolling Hills](<https://liquipedia.net/warcraft/Rolling_Hills>)
  - [(4) Predators](<https://liquipedia.net/warcraft/Predators>)

## Fixes

- Fixed a problem with [Burning Oil](<https://liquipedia.net/warcraft/Burning_Oil>) that caused the effect to not be created when buildings were attacked directly.
- Fixed a problem that caused some instant spells cast after a targeted spell to execute before the targeted spell.
- Fixed problems with the Melee AI when it attempted to use certain instant spells.
- Fixed a problem with Morphing units re-executing commands that were interrupted by the morph timer expiring.
- Fixed an exploit that would allow players to track enemy units under the fog of war with queued move commands.
- Fixed a problem with units following enemy units and never proceeding to the next order when they moved underneath the fog.
- Fixed a problem with spells that can target a point or unit (like [Shockwave](<https://liquipedia.net/warcraft/Shockwave>)) failing when the selected target dies. If the selected target runs under the fog or teleports, the spell is intended to fail.
- Fixed a problem with [Envenomed Spears](<https://liquipedia.net/warcraft/Envenomed_Spears>) wearing off too early if the affected unit was also affected by [Slow Poison](<https://liquipedia.net/warcraft/Slow_Poison>) or the [Orb of Venom](<https://liquipedia.net/warcraft/Orb_of_Venom>).
- Fixed the invisibility transition time for levels 2 and 3 of [Wind Walk](<https://liquipedia.net/warcraft/Wind_Walk>).
- Fixed the orb air attack speeds for the [Blood Mage](<https://liquipedia.net/warcraft/Blood_Mage>), [Pit Lord](<https://liquipedia.net/warcraft/Pit_Lord>), and [Firelord](<https://liquipedia.net/warcraft/Firelord>).
- Fixed the armor upgrade values for Human, Orc, and Undead shops.
- Fixed a problem preventing Phased [Faerie Dragons](<https://liquipedia.net/warcraft/Faerie_Dragon>) from teleporting.
- Fixed an issue with [Faerie Dragons](<https://liquipedia.net/warcraft/Faerie_Dragon>) that could cause them to become unresponsive to most commands if you [Phase Shifted](<https://liquipedia.net/warcraft/Phase_Shift>) just as the unit was attacking something.
- Fixed [Doom](<https://liquipedia.net/warcraft/Doom>) so that the spell now has a maximum creep level.
- Fixed an issue that caused [Crypt Fiends](<https://liquipedia.net/warcraft/Crypt_Fiend>) to deactivate [Web](<https://liquipedia.net/warcraft/Web>) when they unburrowed.
- Fixed a problem with [Cleaving Attack](<https://liquipedia.net/warcraft/Cleaving_Attack>) that would prevent it from working when [Orbs](<https://liquipedia.net/warcraft/Orb>) were equipped.
- Fixed an issue with [Cleaving Attack](<https://liquipedia.net/warcraft/Cleaving_Attack>) that would cause [Thorns Aura](<https://liquipedia.net/warcraft/Thorns_Aura>) to reflect damage on targets that took splash damage.
- Fixed an issue that could cause the [Orb of Annihilation](<https://liquipedia.net/warcraft/Orb_of_Annihilation>)'s splash damage to ignore armor.
- Fixed a problem that could cause [Metamorphosis](<https://liquipedia.net/warcraft/Metamorphosis>) to cancel the effects of a [Staff of Teleportation](<https://liquipedia.net/warcraft/Staff_of_Teleportation>).
- Fixed [Devour](<https://liquipedia.net/warcraft/Devour>) such that devoured units now give experience to the owner of the [Kodo Beast](<https://liquipedia.net/warcraft/Kodo_Beast>) if it gets [polymorphed](<https://liquipedia.net/warcraft/Polymorph>)/[hexed](<https://liquipedia.net/warcraft/Hex>) and instantly digests the unit.
- Fixed rally points such that friendly units will no longer cancel rally orders to [Heroes](<https://liquipedia.net/warcraft/Hero>) that teleport, [Blink](<https://liquipedia.net/warcraft/Blink>), or [Mirror Image](<https://liquipedia.net/warcraft/Mirror_Image>).
- Fixed illusions so they now get correct damage, armor, life, and mana bonuses consistent with the original units.
- Fixed an issue with morphed units that could cause them to cost food when revived by [Animate Dead](<https://liquipedia.net/warcraft/Animate_Dead>) if they had died in their morphed form.
- Fixed the [Storm](<https://liquipedia.net/warcraft/Storm>) Pandaren (from the [Pandaren Brewmaster](<https://liquipedia.net/warcraft/Pandaren_Brewmaster>)'s ultimate) so it now correctly displays [Wind Walk](<https://liquipedia.net/warcraft/Wind_Walk>)'s backstab damage.
- Fixed a problem with [Flame Strike](<https://liquipedia.net/warcraft/Flame_Strike>) that wouldn't allow [Blood Mages](<https://liquipedia.net/warcraft/Blood_Mage>) to become invisible after they finished channeling the spell. Prior to this fix, the Blood Mage would become visible for as long as damage was taking place, despite the fact that he was no longer casting the spell.
- Fixed upgrading buildings such that they now receive the correct hit point bonus from the Masonry upgrade.
- Fixed a problem that could cause manually cast arrow abilities to occasionally fail.
- Fixed racial shops so they no longer block line of sight.
- Fixed multiple units' casting the same spell so they now distribute the load more efficiently.
- Fixed creeps so that missile spells no longer wake them when launched. Instead, the creeps now wake when a spell hits.
- Fixed [channeling](<https://liquipedia.net/warcraft/Channel>) units so they will auto-queue orders issued to the entire selection except for Stop and Hide. Orders issued to the selected subgroup will break channeling (so you can teleport out of the area while channeling).
- Fixed units in the middle of a non-channeling spell such that they will now auto-queue all orders until the spell is complete.
- Fixed Hero icons so their order is now consistent throughout the game.
- Fixed replay speeds so they can once again be changed while the replay is paused.

## Maps

### Expansion - Frozen Throne

- [(4) Turtle Rock](<https://liquipedia.net/warcraft/Turtle_Rock>)
  - <span class="patch-change-neutral" aria-label="Neutral change">●</span> Top right and bottom left creep camps now drop equivalent items.
- [(4) Twisted Meadows](<https://liquipedia.net/warcraft/Twisted_Meadows>)
  - <span class="patch-change-neutral" aria-label="Neutral change">●</span> Added some trees near the south [Mercenary Camp](<https://liquipedia.net/warcraft/Mercenary_Camp>) to prevent mercenary purchase without engaging the creeps.
  - <span class="patch-change-neutral" aria-label="Neutral change">●</span> Added some trees to prevent item purchase from [Goblin Merchant](<https://liquipedia.net/warcraft/Goblin_Merchant>) without engaging creep camp.
- [(6) Demon's Crossing](<https://liquipedia.net/warcraft/Demon%27s_Crossing>)
  - <span class="patch-change-neutral" aria-label="Neutral change">●</span> Removed the two [Dragon Roosts](<https://liquipedia.net/warcraft/index.php?title=Dragon_Roost&action=edit&redlink=1>) and their accompanying creep camps from both sides of the map, then altered the creep camp guarding the remaining Dragon Roost.
  - <span class="patch-change-neutral" aria-label="Neutral change">●</span> Rebalanced most of the creep camps to be more player friendly.
- [(6) Monsoon](<https://liquipedia.net/warcraft/Monsoon>)
  - <span class="patch-change-neutral" aria-label="Neutral change">●</span> Added some trees near the water line to prevent units from moving behind them.
- [(6) Typhoon](<https://liquipedia.net/warcraft/Typhoon>)
  - <span class="patch-change-neutral" aria-label="Neutral change">●</span> Added some trees near the expansion gold mines to prevent the creeps from harassing players when they pass by.
  - <span class="patch-change-neutral" aria-label="Neutral change">●</span> Added some trees to start locations and moved bottom middle start location closer to trees to help with initial harvesting.
- [(6) Upper Kingdom](<https://liquipedia.net/warcraft/Upper_Kingdom>)
  - <span class="patch-change-neutral" aria-label="Neutral change">●</span> The two center creep camps that are guarding gold mines have been pushed back from common pathing areas.
- [(8) Mur'gul Oasis](<https://liquipedia.net/warcraft/Mur%27gul_Oasis>)
  - <span class="patch-change-neutral" aria-label="Neutral change">●</span> Center creeps pushed further back away from common pathing areas through the middle.
- [(8) Gold Rush](<https://liquipedia.net/warcraft/Gold_Rush>)
  - <span class="patch-change-neutral" aria-label="Neutral change">●</span> Fixed missing [Tavern](<https://liquipedia.net/warcraft/Tavern>) from the bottom left corner.

### Classic - Reign of Chaos

- [(6) Dark Forest](<https://liquipedia.net/warcraft/Dark_Forest>)
  - <span class="patch-change-neutral" aria-label="Neutral change">●</span> Cleaned up some trees to provide wider areas for larger groups to path through.
  - <span class="patch-change-neutral" aria-label="Neutral change">●</span> The creep camp guarding the top middle expansion gold mine no longer attacks units that path nearby.

## Balance Updates

### General

- <span class="patch-change-neutral" aria-label="Neutral change">●</span> [Haunted](<https://liquipedia.net/warcraft/Haunted_Goldmine>) and [Entangled Gold Mines](<https://liquipedia.net/warcraft/Entangled_Gold_Mine>) are now indicated on the minimap.
- <span class="patch-change-buff" aria-label="Buff">+</span> The experience bonus for having a single Hero and owning a tier-2 or tier-3 town hall has been increased to +15%/+30% from +10%/+20%.
- <span class="patch-change-buff" aria-label="Buff">+</span> Line damage spells such as [Shockwave](<https://liquipedia.net/warcraft/Shockwave>), [Carrion Swarm](<https://liquipedia.net/warcraft/Carrion_Swarm>), [Breath of Fire](<https://liquipedia.net/warcraft/Breath_of_Fire>), and [Breath of Frost](<https://liquipedia.net/warcraft/Breath_of_Frost>) no longer damage a targeted friendly unit.
- <span class="patch-change-neutral" aria-label="Neutral change">●</span> Default autocast spells (like [Abolish Magic](<https://liquipedia.net/warcraft/Abolish_Magic>) or [Bloodlust](<https://liquipedia.net/warcraft/Bloodlust>)) that require research will now have autocast enabled when the research completes.
- <span class="patch-change-neutral" aria-label="Neutral change">●</span> Arrow abilities set to autocast now override [Orb](<https://liquipedia.net/warcraft/Orb>) effects.
- <span class="patch-change-neutral" aria-label="Neutral change">●</span> [Repairing](<https://liquipedia.net/warcraft/Repair>) an upgrading building now uses the repair time and cost of the original building.
- <span class="patch-change-neutral" aria-label="Neutral change">●</span> Harvesting, building, and repairing workers are the only units left behind by a teleport.
- <span class="patch-change-neutral" aria-label="Neutral change">●</span> [Hexed](<https://liquipedia.net/warcraft/Hex>) and [polymorphed](<https://liquipedia.net/warcraft/Polymorph>) units now have the same statistics as the normal units except for movement speed and the model. Previously, these abilities were changing the armor type and hit point regeneration type.
- <span class="patch-change-neutral" aria-label="Neutral change">●</span> Constructing [Peasants](<https://liquipedia.net/warcraft/Peasant>) are now included in group selections. A constructing Peasant will automatically queue all orders unless it is the only unit selected, or until it receives a Stop order.
- <span class="patch-change-nerf" aria-label="Nerf">−</span> [Channeling](<https://liquipedia.net/warcraft/Channel>) ultimates now cancel [invulnerability](<https://liquipedia.net/warcraft/Invulnerability>). If an invulnerability spell is used while channeling, channeling will end.
- <span class="patch-change-buff" aria-label="Buff">+</span> Damage-capped AOE spells now have a seperate cap for friendly, enemy, and neutral units.
- <span class="patch-change-buff" aria-label="Buff">+</span> Enemy units now take damage from [Lightning Shielded](<https://liquipedia.net/warcraft/Lightning_Shield>) illusions.
- If a unit is rallied to a unit/Hero that dies, the rallied unit will now continue to move towards the last spot the rally target occupied.

### [Human](<https://liquipedia.net/warcraft/Human>)

- <span class="patch-change-neutral" aria-label="Neutral change">●</span> [Defend](<https://liquipedia.net/warcraft/Defend>) has been reworked. Piercing damage is still reduced by 50%, and there is now an additional 30% chance that a defending Footman will reflect unit attacks back on the source for full damage. Piercing damage building attacks have a 30% chance to do no damage.
- <span class="patch-change-buff" aria-label="Buff">+</span> [Banish](<https://liquipedia.net/warcraft/Banish>) now costs mana 75/60/50 by level, and has a 0-second cooldown at all levels, down from 5/3/1 seconds.
- <span class="patch-change-nerf" aria-label="Nerf">−</span> [Siphon Mana](<https://liquipedia.net/warcraft/Siphon_Mana>) drain per second has been reduced to 15/30/45 from 18/35/55.
- <span class="patch-change-neutral" aria-label="Neutral change">●</span> [Siphon Mana](<https://liquipedia.net/warcraft/Siphon_Mana>) has been reworked. It now transfers mana from an enemy to the [Blood Mage](<https://liquipedia.net/warcraft/Blood_Mage>), or from the Blood Mage to an ally. Additionally, Siphon Mana can push the Blood Mage's mana up to as much as twice its normal maximum value, though mana gained in this way drains off rapidly if not used.
- <span class="patch-change-buff" aria-label="Buff">+</span> [Blood Mage](<https://liquipedia.net/warcraft/Blood_Mage>) attack speed increased by 30%.
- <span class="patch-change-buff" aria-label="Buff">+</span> [Flame Strike](<https://liquipedia.net/warcraft/Flame_Strike>) damage cap set to the equivalent of 6 targets, up from 5.
- <span class="patch-change-buff" aria-label="Buff">+</span> [Knight](<https://liquipedia.net/warcraft/Knight>) hit points increased to 835 from 800.
- <span class="patch-change-buff" aria-label="Buff">+</span> [Arcane Towers](<https://liquipedia.net/warcraft/Arcane_Tower>) now deal 20 bonus damage per attack to summoned units.
- <span class="patch-change-nerf" aria-label="Nerf">−</span> [Divine Shield](<https://liquipedia.net/warcraft/Divine_Shield>) can no longer be deactivated.
- <span class="patch-change-nerf" aria-label="Nerf">−</span> [Phoenixes](<https://liquipedia.net/warcraft/Phoenix>) no longer regenerate life from a [Fountain of Health](<https://liquipedia.net/warcraft/Fountain_of_Health>).

### [Undead](<https://liquipedia.net/warcraft/Undead>)

- <span class="patch-change-nerf" aria-label="Nerf">−</span> [Death Knight](<https://liquipedia.net/warcraft/Death_Knight>) base armor reduced to 3 from 4.
- <span class="patch-change-buff" aria-label="Buff">+</span> [Banshee](<https://liquipedia.net/warcraft/Banshee>) attack range increased to 600 from 500.
- <span class="patch-change-buff" aria-label="Buff">+</span> Units raised by [Animate Dead](<https://liquipedia.net/warcraft/Animate_Dead>) are now invulnerable to dispels as well as damage.
- <span class="patch-change-nerf" aria-label="Nerf">−</span> [Destroyers](<https://liquipedia.net/warcraft/Destroyer>) no longer regenerate mana from a Fountain of Mana.
- <span class="patch-change-buff" aria-label="Buff">+</span> [Unsummoning](<https://liquipedia.net/warcraft/Unsummon_Building>) an upgraded building now provides resources for the original building in addition to the cost of the upgrade (before it was just the cost of the upgrade).
- <span class="patch-change-neutral" aria-label="Neutral change">●</span> The [Nerubian Towers](<https://liquipedia.net/warcraft/Nerubian_Tower>)' frost attacks now properly affect magic-immune units.
- <span class="patch-change-neutral" aria-label="Neutral change">●</span> [Devour Magic](<https://liquipedia.net/warcraft/Devour_Magic>) now dispels the owl summoned by [Sentinel](<https://liquipedia.net/warcraft/Sentinel>), but does not give mana to the [Destroyer](<https://liquipedia.net/warcraft/Destroyer>).
- <span class="patch-change-neutral" aria-label="Neutral change">●</span> Since we have corrected the splash damage bug with [Destroyers](<https://liquipedia.net/warcraft/Destroyer>), we have reverted Destroyers to their old 1.14 statistics. Destroyers now have mana regeneration of -3/sec (down from -6/sec), [Orb of Annihilation](<https://liquipedia.net/warcraft/Orb_of_Annihilation>) now costs 25 mana down from 50 mana, and [Devour Magic](<https://liquipedia.net/warcraft/Devour_Magic>) restores 75 mana per unit dispelled, down from 150. Note that Devour Magic no longer gives health or mana when a player devours friendly buffs.

### [Orc](<https://liquipedia.net/warcraft/Orc>)

- <span class="patch-change-buff" aria-label="Buff">+</span> [Wind Walk](<https://liquipedia.net/warcraft/Wind_Walk>) now allows the [Blademaster](<https://liquipedia.net/warcraft/Blademaster>) to walk through units.
- <span class="patch-change-nerf" aria-label="Nerf">−</span> [Wind Walk](<https://liquipedia.net/warcraft/Wind_Walk>)'s backstab damage reduced to 40/70/100 from 50/85/120.
- <span class="patch-change-buff" aria-label="Buff">+</span> [Chain Lightning](<https://liquipedia.net/warcraft/Chain_Lightning>) will now jump to sleeping targets if the primary target is also asleep.
- <span class="patch-change-buff" aria-label="Buff">+</span> [Tauren Chieftain](<https://liquipedia.net/warcraft/Tauren_Chieftain>) base [Intelligence](<https://liquipedia.net/warcraft/Intelligence>) increased to 15 from 14.
- <span class="patch-change-nerf" aria-label="Nerf">−</span> [Troll Batrider](<https://liquipedia.net/warcraft/Troll_Batrider>) build time increased from 25 to 28.
- <span class="patch-change-buff" aria-label="Buff">+</span> [Unstable Concoction](<https://liquipedia.net/warcraft/Unstable_Concoction>) primary target damage increased to 600 from 550.
- <span class="patch-change-nerf" aria-label="Nerf">−</span> [Troll Batriders](<https://liquipedia.net/warcraft/Troll_Batrider>) can no longer use [Unstable Concoction](<https://liquipedia.net/warcraft/Unstable_Concoction>) while [Banished](<https://liquipedia.net/warcraft/Banish>).
- <span class="patch-change-nerf" aria-label="Nerf">−</span> Experience granted for killing the [Spirit Wolves](<https://liquipedia.net/warcraft/Spirit_Wolf>) summoned by the spell [Feral Spirit](<https://liquipedia.net/warcraft/Feral_Spirit>) increased by approximately 40%.
- <span class="patch-change-neutral" aria-label="Neutral change">●</span> [Spirit Walkers](<https://liquipedia.net/warcraft/Spirit_Walker>) now appear before [Raiders](<https://liquipedia.net/warcraft/Raider>) and [Kodo Beasts](<https://liquipedia.net/warcraft/Kodo_Beast>) in the group selection.
- <span class="patch-change-buff" aria-label="Buff">+</span> [Spirit Link](<https://liquipedia.net/warcraft/Spirit_Link>) can now be used to affect [illusions](<https://liquipedia.net/warcraft/index.php?title=Illusion&action=edit&redlink=1>).

### [Night Elf](<https://liquipedia.net/warcraft/Night_Elf>)

- <span class="patch-change-nerf" aria-label="Nerf">−</span> [Abolish Magic](<https://liquipedia.net/warcraft/Abolish_Magic>) no longer auto-dispels hero spells.
- <span class="patch-change-buff" aria-label="Buff">+</span> [Abolish Magic](<https://liquipedia.net/warcraft/Abolish_Magic>) no longer removes positive buffs on friendlies or negative buffs on enemies when manually cast (it already did this for autocast).
- <span class="patch-change-buff" aria-label="Buff">+</span> [Rejuvenation](<https://liquipedia.net/warcraft/Rejuvenation>) can now target magic immune units
- <span class="patch-change-nerf" aria-label="Nerf">−</span> [Faerie Fire](<https://liquipedia.net/warcraft/Faerie_Fire>) armor debuff reduced to 4 from 5.
- <span class="patch-change-buff" aria-label="Buff">+</span> [Archer](<https://liquipedia.net/warcraft/Archer>) hit points increased to 245 from 240.
- <span class="patch-change-buff" aria-label="Buff">+</span> [Faerie Dragon](<https://liquipedia.net/warcraft/Faerie_Dragon>) damage increased to 14-16 from 13-14.
- <span class="patch-change-neutral" aria-label="Neutral change">●</span> Level-1 [Entangling Roots](<https://liquipedia.net/warcraft/Entangling_Roots>) base duration reduced to 9 seconds from 12, but level-3 Entangling Roots damage increased to 25 per second from 15 per second.
- <span class="patch-change-buff" aria-label="Buff">+</span> [Ancient Protector](<https://liquipedia.net/warcraft/Ancient_Protector>)'s attack now uses a homing missile.
- <span class="patch-change-nerf" aria-label="Nerf">−</span> The [Huntress](<https://liquipedia.net/warcraft/Huntress>)' bouncing attacks will no longer bounce back to the initial target.
- <span class="patch-change-buff" aria-label="Buff">+</span> [Shadow Strike](<https://liquipedia.net/warcraft/Shadow_Strike>) is no longer removed by Banish.
- <span class="patch-change-nerf" aria-label="Nerf">−</span> [Taunt](<https://liquipedia.net/warcraft/Taunt>) now affects only the 10 closest units. It is also now disabled by Banish.

### Neutrals

- <span class="patch-change-nerf" aria-label="Nerf">−</span> [Naga Sea Witch](<https://liquipedia.net/warcraft/Naga_Sea_Witch>) speed reduced to 270 from 300.
- <span class="patch-change-buff" aria-label="Buff">+</span> [Cluster Rockets](<https://liquipedia.net/warcraft/Cluster_Rockets>) mana cost reduced to 70 from 75.
- <span class="patch-change-nerf" aria-label="Nerf">−</span> [Voidwalker](<https://liquipedia.net/warcraft/Voidwalker>) mercenaries now cost 2 food, up from 1.
- <span class="patch-change-nerf" aria-label="Nerf">−</span> [Hydras](<https://liquipedia.net/warcraft/Hydra>) spawned from a splitting parent are no longer considered summoned units.

### [Items](<https://liquipedia.net/warcraft/Item>)

- <span class="patch-change-neutral" aria-label="Neutral change">●</span> Targeting an unwalkable location with a [Scroll of Town Portal](<https://liquipedia.net/warcraft/Scroll_of_Town_Portal>) will now try to place units as close to that location as possible. If no valid location can be found, the units will be teleported to an area around the town hall.
- <span class="patch-change-buff" aria-label="Buff">+</span> All [Orbs](<https://liquipedia.net/warcraft/Orb>) now affect magic-immune units.
- <span class="patch-change-buff" aria-label="Buff">+</span> [Orb of Corruption](<https://liquipedia.net/warcraft/Orb_of_Corruption>) debuff can no longer be dispelled.
- <span class="patch-change-neutral" aria-label="Neutral change">●</span> [Orb of Fire](<https://liquipedia.net/warcraft/Orb_of_Fire>) now deals Spell damage instead of Magic damage.
- <span class="patch-change-neutral" aria-label="Neutral change">●</span> [Mechanical Critters](<https://liquipedia.net/warcraft/Mechanical_Critter>) are no longer displayed on the minimap.
- <span class="patch-change-neutral" aria-label="Neutral change">●</span> [Mechanical Critters](<https://liquipedia.net/warcraft/Mechanical_Critter>) no longer teleport with you.
- <span class="patch-change-neutral" aria-label="Neutral change">●</span> [Amulet of Spell Shield](<https://liquipedia.net/warcraft/Amulet_of_Spell_Shield>) no longer blocks physical skills (e.g., [Ensnare](<https://liquipedia.net/warcraft/Ensnare>)).

<br /> **Notes:**

- *Replays are incompatible between major game revisions (1.16 replays cannot be viewed with the 1.17 version of Warcraft III). Custom save games will not load from version 1.16*.

## External Links

- [Patch Notes](<https://web.archive.org/web/20050206020437/http://www.blizzard.com:80/support/?id=mwr0829p>).

Adapted from [Liquipedia Warcraft](<https://liquipedia.net/warcraft/index.php?title=Patch_1.17&oldid=436871>) ([contributors](<https://liquipedia.net/warcraft/index.php?title=Patch_1.17&action=history>)) under [CC BY-SA 3.0](<https://creativecommons.org/licenses/by-sa/3.0/>).
