---
title: "2.0.3"
description: "Warcraft III Reforged patch notes for 2.0.3, released July 17, 2025."
---

## Game Servers

- Custom Game lobby advertisements now properly timeout 15 minutes after the most recent player has joined or left
  - This timer resets every time a player joins or leaves
- Fixed an issue where some players with classic keys were having licensing problems
- Fixed an issue where custom game invites were not working properly

## General

- Added a countdown timer to the UI for construction and training
- Ctrl + C now camera tracks a selected unit instead of just snapping to location
- Fixed an issue where some triggers would sometimes not be saved correctly
  - Existing saved games may still have this issue, but any new ones should now be saved correctly
- Fixed an issue where going into a single player custom game would sometimes put you into a multiplayer lobby

## Performance

- Optimized AI functions for finding build locations
  - This should optimize how AI players look for places to build structures, resulting in better performance in games with a high number of AI players
  - Please watch for and report unexpected behavior changes
- Optimized heavy particle counts of some Reforged VFX
- Improved performance for rendering terrain

## Visuals

- Updated Reforged shaders. Players should see improved intensity of shadows and lighting
- Based on feedback, we’ve lowered the brightness of units and portraits in Classic HD graphics
- Replaced the classic main menu and campaign .webm backgrounds with .mdl renders
- Environment Classic HD/Reforged toggles no longer control gold mines and fountains. The Buildings toggle now controls these
- Fixed certain VFX appearing as white squares in Classic HD mode
- Tree idle animation now enabled in Reforged environment
- Added options for ambient occlusion and bloom in the options menu
  - Note that these settings will lower performance when enabled in 4K resolution
- Fixed an issue where units with transparency were less transparent than intended when on water
- Fixed an issue where custom unit portraits were incorrectly inheriting a portrait from their base units
- Fixed an issue where icons for custom skins would sometimes show their base icons
- Fixed an issue where units would sometimes be invisible after loading a saved game
  - Existing saved games may still have this issue, but any new ones should now be saved correctly
- Fixed a few model files which were not correctly being included with the game

## Audio

- Fixed an issue where map music would sometimes continue playing at the end of a map, or during a cinematic
- Fixed an issue where music would overlap with music from a saved game

## World Editor

- Custom campaigns may now use MDL files for mission select backgrounds
- Increased doodad limit from 30000 to 130000. Use with caution!
- Increased the draw distance in the World Editor
- Fixed an issue with weather effect \[RAhr\] triggering permanent rain
- Fixed an issue with the model viewer window being incorrectly scaled
- Fixed an issue with the Summoned Units window being incorrectly scaled
- Fixed an issue with Variables window column width not saving after closing the window
- Fixed an issue where \[AIsb\] was not respecting the cooldown of its attached ability when used on an item
- Fixed an issue where \[AIf2\] had hidden bonus damage and attack index data fields
- Fixed an issue where Barrage upgrade was overwriting the projectile art of the primary attack
- Fixed an issue where a unit that had a health upgrade and spellbook ability would die upon creation
- Fixed the following natives:
  - The following changes affect many natives and fields, and are an attempt to fix some broader systems instead of individual bugs. Please report any bugs (or new fixes!) related to these changes:
    - Fixed dozens of broken BlzSetAbility\_\_\_\_Field natives
    - BlzSetAbility\_\_\_\_LevelField natives now attempt to forcibly refresh the ability’s data so changes are reflected. For example, orb of fire (AIf2) now has its damage bonus properly updated due to this change
  - BlzSetUnitIntegerField now supports UNIT\_IF\_PRIMARY\_ATTRIBUTE
  - BlzSetUnitWeaponIntegerField now supports UNIT\_WEAPON\_IF\_ATTACK\_WEAPON\_TYPE
  - BlzSetUnitWeaponIntegerField no longer causes a crash when trying to set a field related to an attack type the unit didn’t originally have
  - BlzSetUnitWeaponIntegerField now works properly with the following fields:
    - UNIT\_WEAPON\_IF\_ATTACK\_MAXIMUM\_NUMBER\_OF\_TARGETS
    - UNIT\_WEAPON\_IF\_ATTACK\_DAMAGE\_NUMBER\_OF\_DICE
    - UNIT\_WEAPON\_IF\_ATTACK\_DAMAGE\_SIDES\_PER\_DIE
    - UNIT\_WEAPON\_IF\_ATTACK\_DAMAGE\_BASE
  - BlzSetUnitIntegerField(unit, UNIT\_IF\_MOVE\_TYPE, 2) now properly allows a ground unit to fly
  - Added a new field UNIT\_RF\_FLY\_MAX\_HEIGHT (ufmh)
  - BlzSetUnitBooleanField now properly sets UNIT\_BF\_HIDE\_MINIMAP\_DISPLAY
  - BlzSetUnitStringField now immediately updates the unit’s shadow when using UNIT\_SF\_SHADOW\_IMAGE
  - BlzSetUnitRealField now correctly sets UNIT\_RF\_CAST\_POINT and UNIT\_RF\_CAST\_BACK\_SWING regardless of when you spend your first skill point
  - ABILITY\_RLF\_CASTING\_TIME now properly updates an ability’s casting time
- The following features can now be found under Map Options
  - Added the ability to force players to use a specific zoom level
  - Added the ability to remove the ‘!’ from denying appearing
- Added a new ability \[Amgi\]. This ability prevents bouncing missile attacks from bouncing to and from structures
  - Users will be able to modify the Targets Allowed field in this ability to modify which unit type will stop the bounces.
- Added a new ability \[AUa2\]. This ability is the new version of Animate Dead that allows units to carry over their abilities

## Hotkeys

- Significantly increased the amount of bindable keys
- Added new bindable commands for Menu, Game, Replay, and Observer commands
- Added a Conflicts section in the hotkey menu to display any key conflicts
  - Clicking on a conflict will bring you the relevant hotkey
- Added support for non QWERTY, non English keyboard layouts while using grid keys
- Removed hotkeys for passive abilities
  - Hotkeys for learning passive abilities still exists
- Unlinked Peasant and Militia hotkey conflict detection
- Changed the ordering of mercenaries so that it is possible to assign QWER to every camp without conflict
- Removed Pocket Factory from the list of Neutral Buildings
- Removed Select Unit ability from the Tavern
- Fixed an issue where Hero Select and Inventory keys were not detecting conflicts
- Added Nether Dragon Roost to Neutral Buildings
- Added Entangled Gold Mine to Night Elf Buildings

## Multiplayer

- Added a Makrura Snapper portrait
- Fixed an issue with Arranged Team badges not displaying correct info
- Fixed an issue with MMR and level not being displayed on loading screens
- Fixed an issue with placement matches displaying incorrectly in the post-game screen
- Added MMR data to Solo and Arranged Team Badges
- Adjustments were made to how MMR gains and losses are calculated
  - Players have a hidden stat that is called variance. The higher the variance, the bigger the MMR swings (When a player starts their placement matches they have high variance, after many games, the variance bottoms out). In team games, the current system adds every players MMR and variance together. For example, in a 2v2 game, where one side is a 4500 arranged team, and the other side is a 4000 and 4200 rated random team, the system views it as a 9000 MMR side against a 8200 MMR side. We are changing this so that instead of taking the sum, the system now takes the average MMR and variance, so now the system will view the match as 4500 vs 4100
  - In addition to the above change, we are also doubling all MMR gains and losses
  - We are hoping these changes reduce the occurrence of extreme MMR gains and losses in some situations, while also spreading out the distribution of MMR. The team will continue to monitor this and make adjustments as necessary

## Balance

### General

- <span class="patch-change-neutral" aria-label="Neutral change">●</span> All attacks with a ground area of effect attack have the [Ward](<https://liquipedia.net/warcraft/Ward>) unit type added to their list of area of effect targets
- <span class="patch-change-neutral" aria-label="Neutral change">●</span> [Piercing damage](<https://liquipedia.net/warcraft/Armor_and_Attack_types#Attack_types>) against [Heavy armor](<https://liquipedia.net/warcraft/Armor_and_Attack_types#Armor_types>) decreased from 100% to 90%

### Human

- <span class="patch-change-buff" aria-label="Buff">+</span> <a href="https://liquipedia.net/warcraft/Mountain_King"><img src="https://liquipedia.net/commons/images/thumb/9/9a/Wc3BTNHeroMountainKing.png/20px-Wc3BTNHeroMountainKing.png" alt="" width="20" height="20" /></a> [Mountain King](<https://liquipedia.net/warcraft/Mountain_King>) [Bash](<https://liquipedia.net/warcraft/Bash>) will now be able to stun magic immune air units when attacking with an orb

### Orc

- <span class="patch-change-buff" aria-label="Buff">+</span> [Pulverize](<https://liquipedia.net/warcraft/Pulverize>) can now target [Wards](<https://liquipedia.net/warcraft/Ward>)
- <span class="patch-change-buff" aria-label="Buff">+</span> [Burning Oil](<https://liquipedia.net/warcraft/Burning_Oil>) can now target [Wards](<https://liquipedia.net/warcraft/Ward>)

### Night Elf

- <span class="patch-change-nerf" aria-label="Nerf">−</span> [Wisp](<https://liquipedia.net/warcraft/Wisp>) Lumber Gather rate decreased from 7 to 7.5 seconds
- <span class="patch-change-buff" aria-label="Buff">+</span> [Archer](<https://liquipedia.net/warcraft/Archer>) health increased from 255 to 275
- <span class="patch-change-buff" aria-label="Buff">+</span> Pick up [Archer](<https://liquipedia.net/warcraft/Archer>), Mount Hippogryph, and Dismount cooldowns decreased from 30 to 5
- <span class="patch-change-buff" aria-label="Buff">+</span> [Hippogryph Rider](<https://liquipedia.net/warcraft/Hippogryph_Rider>) health increased from 780 to 800
- <span class="patch-change-nerf" aria-label="Nerf">−</span> [Huntress](<https://liquipedia.net/warcraft/Huntress>) glaives will no longer bounce to and from structures
- <span class="patch-change-buff" aria-label="Buff">+</span> [Moon Glaives](<https://liquipedia.net/warcraft/Moon_Glaive>) upgrade time decreased from 60 to 50

### Undead

- <span class="patch-change-buff" aria-label="Buff">+</span> Units resurrected by [Animate Dead](<https://liquipedia.net/warcraft/Animate_Dead>) now have access to their abilities they had when they were alive
- <span class="patch-change-buff" aria-label="Buff">+</span> [Lich](<https://liquipedia.net/warcraft/Lich>) [Frost Nova](<https://liquipedia.net/warcraft/Frost_Nova>) range increased from 700/700/700 to 750/750/750
- <span class="patch-change-buff" aria-label="Buff">+</span> [Gargoyle](<https://liquipedia.net/warcraft/Gargoyle>) Prioritize now toggles properly when in a group

### Neutral

- <span class="patch-change-buff" aria-label="Buff">+</span> [Pitlord](<https://liquipedia.net/warcraft/Pit_Lord>) [Cleave](<https://liquipedia.net/warcraft/Cleaving_Attack>) can now target [Wards](<https://liquipedia.net/warcraft/Ward>)
- <span class="patch-change-buff" aria-label="Buff">+</span> [Dark Ranger](<https://liquipedia.net/warcraft/Dark_Ranger>) [Drain Life](<https://liquipedia.net/warcraft/Life_Drain>) mana cost decreased from 50/50/50 to 25/25/25
- <span class="patch-change-buff" aria-label="Buff">+</span> [Dark Ranger](<https://liquipedia.net/warcraft/Dark_Ranger>) [Drain Life](<https://liquipedia.net/warcraft/Life_Drain>) self damage type changed from [Magic](<https://liquipedia.net/warcraft/Armor_and_Attack_types#Attack_types>) to [Universal](<https://liquipedia.net/warcraft/Armor_and_Attack_types#Attack_types>). This will allow [Life Drain](<https://liquipedia.net/warcraft/Life_Drain>) to continue to transfer while the caster is magic immune
- <span class="patch-change-buff" aria-label="Buff">+</span> [Tinker](<https://liquipedia.net/warcraft/Tinker>) [Pocket Factory](<https://liquipedia.net/warcraft/Pocket_Factory>) spawn interval decreased from 5/4.5/3.5/3 to 4.5/4/3.5/3 per [Engineering](<https://liquipedia.net/warcraft/Engineering_Upgrade>) level
- <span class="patch-change-buff" aria-label="Buff">+</span> [Tinker](<https://liquipedia.net/warcraft/Tinker>) [Cluster Rockets](<https://liquipedia.net/warcraft/Cluster_Rockets>) max damage per interval increased from 105/195/300 to 200/250/300
  - [Cluster Rockets](<https://liquipedia.net/warcraft/Cluster_Rockets>) contains 4 damage intervals, so if a unit stays in the area for the whole duration of the spell, it will take 4 instances of damage. This change increases the max damage that can be spread across multiple units per interval.
- <span class="patch-change-buff" aria-label="Buff">+</span> [Brewmaster](<https://liquipedia.net/warcraft/Pandaren_Brewmaster>) [Breath of Fire](<https://liquipedia.net/warcraft/Breath_of_Fire>) damage increased from 65/125/170 to 80/130/180
- <span class="patch-change-buff" aria-label="Buff">+</span> [Brewmaster](<https://liquipedia.net/warcraft/Pandaren_Brewmaster>) [Breath of Fire](<https://liquipedia.net/warcraft/Breath_of_Fire>) max damage increased from 480/800/1200 to 600/900/1200
- <span class="patch-change-nerf" aria-label="Nerf">−</span> [Brewmaster](<https://liquipedia.net/warcraft/Pandaren_Brewmaster>) [Breath of Fire](<https://liquipedia.net/warcraft/Breath_of_Fire>) initial area of effect decreased from 125/125/125 to 60/60/60
- <span class="patch-change-nerf" aria-label="Nerf">−</span> [Brewmaster](<https://liquipedia.net/warcraft/Pandaren_Brewmaster>) [Breath of Fire](<https://liquipedia.net/warcraft/Breath_of_Fire>) final area of effect decreased from 300/300/300 to 175/175/175
  - Previously, [Breath of Fire](<https://liquipedia.net/warcraft/Breath_of_Fire>) could hit units that were significantly farther away than the visuals of the spell suggested. These changes make it so that the area of effect are brought in line with the visuals. The area of effect parameter controls the initial width of the Breath, while the final area of effect controls the radius at the tail end of the spell. To compensate for the nerf to range, overall damage of the spell has been increased.
- <span class="patch-change-buff" aria-label="Buff">+</span> [Brewmaster](<https://liquipedia.net/warcraft/Pandaren_Brewmaster>) [Breath of Fire](<https://liquipedia.net/warcraft/Breath_of_Fire>) damage over time from 7/14/21 to 10/15/25
- <span class="patch-change-nerf" aria-label="Nerf">−</span> Removed [Vampiric Aura](<https://liquipedia.net/warcraft/Vampiric_Aura>) and [Death Coil](<https://liquipedia.net/warcraft/Death_Coil>) from Level 3 [Skeletal Orc](<https://liquipedia.net/warcraft/Skeletal_Orc>)
- Fixed an issue where the neutral variant of [Brilliance Aura](<https://liquipedia.net/warcraft/Brilliance_Aura>) was not displaying decimal values in the tooltip

## Bug Fixes

- Fixed an issue with Tinker stacking the effects of regeneration from items when killed in Robo-form
- Fixed an issue where Demon Hunter Immolation would continue to drain mana when turned off if Immolation is leveled during Hex
- Units that are hexed will no longer have a short window where their items bonuses do not apply to them
- Orb effects will now properly proc when units auto acquire targets.
- Orb of Slow and Orb of Lightning will now function properly if bought while silenced

## External links

- [PTR Patch Notes - Week 1](<https://us.forums.blizzard.com/en/warcraft3/t/version-203-ptr-notes/36314>).
- [PTR Patch Notes - Week 2](<https://us.forums.blizzard.com/en/warcraft3/t/version-203-ptr-notes-week-2/36388>).
- [PTR Patch Notes - Week 3](<https://us.forums.blizzard.com/en/warcraft3/t/version-203-ptr-notes-week-3/36490>).
- [Patch Notes](<https://us.forums.blizzard.com/en/warcraft3/t/warcraft-iii-reforged-patch-notes-version-203/36567>).

Adapted from [Liquipedia Warcraft](<https://liquipedia.net/warcraft/index.php?title=Patch_2.0.3&oldid=992689>) ([contributors](<https://liquipedia.net/warcraft/index.php?title=Patch_2.0.3&action=history>)) under [CC BY-SA 3.0](<https://creativecommons.org/licenses/by-sa/3.0/>).
