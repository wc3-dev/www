---
title: "1.35.0"
description: "Warcraft III Reforged patch notes for 1.35.0, released January 19, 2023."
---

## Custom Campaigns

Players can now download Custom Campaigns to play or create their own.

- Some Custom Campaigns can be played using either Reforged or Classic art.
- Reworked frontend menu. Campaigns are now located under the “Single Player” menu.
- Custom campaigns now track the difficulty a mission was completed on.
- “Load saved game” menu can now reload custom campaign save files.
- Added informational prompt to show users where to install campaign files to.
- Added “Is Cinematic” option to the campaign editor to change campaign buttons to use the camera thumbnail instead of difficulty progression.
- Added campaign thumbnail preview support to Reforged.
- Added ambient sound support to Reforged.
- Added WebM support for campaign backgrounds. For legacy custom campaigns that previously used 3D backgrounds, a WebM can be used to replace that background in the WebUI.
- Custom campaign list menu now auto-refreshes upon resuming game window focus.
- Added support for custom movies in Warcraft III/Movies. This is file format dependent, a VP9 encoded AVI file, with an MP3 for audio in Warcraft III/Movies/Audio.
- Added Friends presence support for Custom Campaigns.
- Updated default campaign backgrounds to reforged style.
- Added user presence for Custom Campaigns
- Added rich/color formatted text support to custom campaign menus.

## Ranked Play

- The Season will roll on January 19, 2023 when Patch 1.35.0 goes live. We initially plan for this season to last one year, but we may adjust the end date based on player feedback.
  - Seasons have been reduced from 12 months to 6 months.
- MMR for all races and modes will be reset during the season rollover.
- Players will begin the new season with placement matches.
- Updated the Map Pool in 1v1,2v2,4v4 and FFA.
- Leaderboard caching has been updated to be more responsive.
- The Leaderboard will now update correctly.
- MMR no longer displays in the loading screen for FFA Matches.
- User Interface: Added headers to game modes.

## Leaderboards

- We’ve updated the backend services to prevent incorrect results being displayed. Players that have unexpected data displayed must complete a new game for the system to pick up the good data.

## Player Profiles

- Added support for all seasons and multiple-season history.
- Added additional functionality to AT match history which will allow players to access more information.

## Balance

This balance update began with a wide range of changes the team wished to test – some more experimental than others. Our approach to this patch was to first take a look at various community feedback with the goal of diversifying strategy and reducing frustration. We then watched and read a community posts, and we played a great deal of multiplayer matches on the ladder with player feedback in mind. We then analyzed game data.<br /> To find out what ultimately would work, we put many changes into a PTR build as early as possible, and then playtested and calibrated further.<br /> Regarding the Siege Engine rework, we wished to experiment with giving the unit an alternative role other than merely killing buildings (in 1v1). Ultimately, it ended up overlapping too much with other Human units, and due to the loss of its Fortify armor, became less unique. We may revisit the Siege Engine at another time.<br /> We want to thank all the community members who put their time and energy into providing feedback during the PTR. We read your online posts and watched your videos, and found it all very helpful.

### General

- <span class="patch-change-buff" aria-label="Buff">+</span> All Altar Heroes gold cost were reduced from 425 to 400.
- <span class="patch-change-buff" aria-label="Buff">+</span> Revive Time Factor reduced from 0.65 to 0.6.
  - Now: 33s / 66s / 99s / 110s (was 36s / 72s / 107s / 110s)

### Human

- <span class="patch-change-buff" aria-label="Buff">+</span> Blacksmith lumber cost reduced from 60 to 40.
- <span class="patch-change-buff" aria-label="Buff">+</span> Peasant HP increased from 230 to 240.
- <span class="patch-change-buff" aria-label="Buff">+</span> Militia HP increased from 230 to 240.
- <span class="patch-change-buff" aria-label="Buff">+</span> Spell Breaker armor increased from 2 to 3.
- <span class="patch-change-nerf" aria-label="Nerf">−</span> Control Magic requirement changed from T2 to T3.
- <span class="patch-change-nerf" aria-label="Nerf">−</span> Siphon Mana drain rate reduced from 15/30/45 to 15/25/40.
- <span class="patch-change-buff" aria-label="Buff">+</span> Polymorph cost reduced from 220 mana to 200 mana.
- <span class="patch-change-buff" aria-label="Buff">+</span> Mechanical Critter sight range increased from 350 to 500.
- <span class="patch-change-buff" aria-label="Buff">+</span> Siege Engine Barrage damage increased from 14 to 16.
- <span class="patch-change-nerf" aria-label="Nerf">−</span> Siege Engine no longer decreases in unit level when getting the Barrage upgrade.
- <span class="patch-change-nerf" aria-label="Nerf">−</span> Mass Teleport cooldown increased from 20 to 30 seconds.
- <span class="patch-change-buff" aria-label="Buff">+</span> Staff of Sanctuary cost reduced from 250 to 200.
- <span class="patch-change-nerf" aria-label="Nerf">−</span> Orb of Fire damage reduced from +7 to +5.
- <span class="patch-change-buff" aria-label="Buff">+</span> Orb of Fire cost reduced from 325 to 250.

### Orc

- <span class="patch-change-nerf" aria-label="Nerf">−</span> Troll Headhunter build time increased from 20 to 22 seconds.
- <span class="patch-change-buff" aria-label="Buff">+</span> Blademaster Mirror images now do 20% of the Blademaster’s base damage.
- <span class="patch-change-nerf" aria-label="Nerf">−</span> Blademaster Mirror images now give XP relative to their level (Lvl 1: 12xp / Lvl 2: 20xp / Lvl 3+: 30xp).
- <span class="patch-change-buff" aria-label="Buff">+</span> Blademaster Bladestorm cooldown reduced from 180 to 120 seconds.
- <span class="patch-change-nerf" aria-label="Nerf">−</span> Troll Batrider Liquid Fire no longer prevents repairs but now reduces the repair rate by 75%.
- <span class="patch-change-nerf" aria-label="Nerf">−</span> Tauren Chieftain Endurance Aura movement speed bonus reduced from 0.1/0.2/0.3 to 0.1/0.15/0.2.
- <span class="patch-change-buff" aria-label="Buff">+</span> Troll Witchdoctor Stasis Trap activation delay reduced from 9 to 7 seconds.
- <span class="patch-change-buff" aria-label="Buff">+</span> Grunt Brute Strength bonus increased from 100 to 125 HP.
- <span class="patch-change-buff" aria-label="Buff">+</span> Great Hall build time reduced from 150 to 140 seconds.
- <span class="patch-change-nerf" aria-label="Nerf">−</span> Far Seer Feral Spirit mana cost increased from 75 to 85.
- <span class="patch-change-buff" aria-label="Buff">+</span> Far Seer Chain Lighting mana cost was reduced from 120 to 110.

### Night Elf

- <span class="patch-change-nerf" aria-label="Nerf">−</span> Tranquility cooldown increased from 60 seconds to 120 seconds.
- <span class="patch-change-buff" aria-label="Buff">+</span> Starfall cooldown reduced from 180 seconds to 120 seconds.
- <span class="patch-change-buff" aria-label="Buff">+</span> Starfall mana cost reduced from 200 to 150 mana.
- <span class="patch-change-nerf" aria-label="Nerf">−</span> Entangling Roots duration on units reduced from 9/18/30 to 9/17/25.
- <span class="patch-change-buff" aria-label="Buff">+</span> Thorns Aura increased from 0.1/0.2/0.3 to 0.15/0.30/0.45.
- <span class="patch-change-buff" aria-label="Buff">+</span> Mountain Giants now start with +2 armor.
- <span class="patch-change-nerf" aria-label="Nerf">−</span> Hardened Skin damage reduction reduced from 12 to 8.
- <span class="patch-change-nerf" aria-label="Nerf">−</span> Ultravision now requires tier 2.
- <span class="patch-change-buff" aria-label="Buff">+</span> Immolation damage interval reduced from 1 to 0.5 seconds.
- <span class="patch-change-neutral" aria-label="Neutral change">●</span> Immolation damage was reduced from 10/15/20 to 7/12/18 (14/24/36 DPS).
- <span class="patch-change-buff" aria-label="Buff">+</span> Immolation mana cost reduced from 35 to 10 (activation cost: 1, mana required: 9).
- <span class="patch-change-neutral" aria-label="Neutral change">●</span> Druid of the Talon Crow form now does piercing damage.
- <span class="patch-change-nerf" aria-label="Nerf">−</span> Druid of the Talon Crow Damage base damage reduced from 34 to 26.
- <span class="patch-change-buff" aria-label="Buff">+</span> Druid of the Talon crow form mana cost reduced from 50 to 25.
- <span class="patch-change-nerf" aria-label="Nerf">−</span> Druid of the Claw starting mana reduced from 125 to 100.

### Undead

- <span class="patch-change-nerf" aria-label="Nerf">−</span> Anti-Magic Shell can now receive the same summon magic damage inflicted by dispel, purge, and abolish magic.
- <span class="patch-change-nerf" aria-label="Nerf">−</span> Anti-Magic Shell increased from 300 to 420 (increases number of dispels to remove from 2 to 3).
- <span class="patch-change-nerf" aria-label="Nerf">−</span> Unholy Aura movement speed bonus reduced from 0.1/0.175/0.25 to 0.1/0.15/0.2.
- <span class="patch-change-neutral" aria-label="Neutral change">●</span> Animated Dead corpses are now killable.
- <span class="patch-change-buff" aria-label="Buff">+</span> Animated Dead corpses now have diseased cloud if researched.
- <span class="patch-change-nerf" aria-label="Nerf">−</span> Disease cloud duration reduced from 90 to 75 seconds.
- <span class="patch-change-nerf" aria-label="Nerf">−</span> Obsidian Statue level increased from 2 to 3.
- <span class="patch-change-nerf" aria-label="Nerf">−</span> Obsidian Statue spirit touch mana restore reduced from 3 to 2.
- <span class="patch-change-nerf" aria-label="Nerf">−</span> Haunted Goldmine build time increased from 100 to 110 seconds.
- <span class="patch-change-nerf" aria-label="Nerf">−</span> Lich Dark Ritual cooldown increased from 15 to 20 seconds.
- <span class="patch-change-nerf" aria-label="Nerf">−</span> Lich Dark Ritual mana return reduced from 33/66/100 to 33/55/80%.

### Items

- <span class="patch-change-nerf" aria-label="Nerf">−</span> Wand of Illusion reduced from 3 to 2 charges.
- <span class="patch-change-buff" aria-label="Buff">+</span> Wand of Mana Stealing increases mana steal from 50 to 65.
- <span class="patch-change-nerf" aria-label="Nerf">−</span> Legion Doom-Horn movement speed bonus reduced from 0.075 to 0.05.
- <span class="patch-change-nerf" aria-label="Nerf">−</span> Ancient Janggo of Endurance speed bonus reduced from 0.075 to 0.05.

## Bug Fixes and Improvements

- Fixed an issue where early leavers could result in unprocessed matches.
- Fixed an issue with models and textures not loading properly when switching between different custom maps, and graphics.
- Added additional zoom levels (1750,2100,2250).
- Fixed an issue where if you zoomed out too far on specific maps the player would lose visibility.
- Can now view other players’ profiles from arranged match history.
- Fixed an issue where quitting a singleplayer game sends the player to the load saved games.
- Fixed an issue where saving a custom campaign resets string data.
- Fixed an issue with custom campaign loading screen text being misaligned.
- Fixed an issue where the custom game list names bleed into the ping category.
- Fixed an issue where the editor would crash upon saving a campaign without a map opened.
- Fixed an issue where the world editor would crash when editing the damage/defense table.
- Removed the character requirement for report description.
- Fixed an issue where clan ranks were visually displayed incorrectly.
- Added notification indicator when receiving a social request.
- Fixed an issue with leaderboards not updating.
- Fixed occasional crashes when loading into a map with high object counts.
- Fixed a custom campaigns crash upon reloading into the campaign map.
- Fixed disc space error when trying to start a custom campaign mission.
- Fixed variable difficulty flag not being respected on custom campaigns.
- Fixed campaign thumbnail in editor not displaying.
- Fixed a Player Profile issue where viewing another player’s profile would occasionally display that they are a member of your clan even if they are not.
- Prevented loading of custom campaigns named the same as official campaigns to prevent save stomping.
- Fixed an issue where players where the client would freeze changing zones in the Founding of Durotar Campaign.
- Fixed an issue where Destroyer’s dispel magic was not removing anti-magic shell.
- Fixed an issue where workers would still have a repair rate reduction from liquid fire even after the debuff duration expired.
- Fixed an issue where players cannot progress past act 2 on “The Founding of Durotar” campaign on Reforged mode.
- Various maps in the map pool have been updated to the latest version.
- Fixed an issue where “!stats” would show player names in FFA.
- Fixed an issue where a player gets a loss instead of a win in ranked play.
- Fixed an issue where the leaderboard does not update appropriately for RT.
- Fixed an issue where a user who has accounts in multiple regions would show the incorrect amounts of wins and losses in the leaderboard.
- Fixed an issue where placement matches would not record.
- Fixed an issue where games would fail to process with an early leaver.
- Fixed an issue where games would fail to process with AT vs RT with an early leaver.
- Fixed an issue where 4v4 match history would show misaligned names.
- Fixed an issue where the 2nd place FFA winner would still lose MMR and 4th place would gain MMR.
- Fixed an issue where match history details were inaccurate.
- Fixed an issue where Custom Campaign UI would sometimes remain on your screen in other game modes.
- Fixed an issue where loading screen text would be misaligned.
- Fixed a crash that happens when you exit a map with no description.
- Fixed an issue where Player Profile Match History AT Filter not showing the correct info about your matches, or not showing you all of your matches.
- Fixed an issue where the Versus Ranked Stats Widget displayed the incorrect information.
- Added localization for text “Press Tab”.
- Fixed an issue where map information missing from the player profile.
- Fixed an issue where players were getting ranked after playing only 3 matches instead of 5.

## External links

- [Patch Notes](<https://us.forums.blizzard.com/en/warcraft3/t/warcraft-iii-reforged-patch-1350-notes-january-19/29812>).

### Hotfixes

- [1.35.0.20063 hotfix](<https://us.forums.blizzard.com/en/warcraft3/t/warcraft-iii-reforged-hotfixes-updated-march-21/28629/9>)

Adapted from [Liquipedia Warcraft](<https://liquipedia.net/warcraft/index.php?title=Patch_1.35.0&oldid=911579>) ([contributors](<https://liquipedia.net/warcraft/index.php?title=Patch_1.35.0&action=history>)) under [CC BY-SA 3.0](<https://creativecommons.org/licenses/by-sa/3.0/>).
