---
title: "1.30.1"
description: "Warcraft III The Frozen Throne patch notes for 1.30.1, released September 13, 2018."
---

## Specific Changes &amp; Improvements

- Game client can now use up to 3GB of memory
- -nativefullscr mouse sensitivity is on point
- Updated observer API to export more game information

## Bug Fixes

### Gameplay

- \[Mac\]\[10.14 Beta\] Cursor responds in game
- FMOD related crashes on many custom maps resolved. Testing was conducted on various MOBAS, Horde Vs Alliance X3, Sunken City, ORD8.4, and numerous test maps submitted by community
- Silent map crashes resolved on popular custom maps
- Maps calling preload() with a file string shorter than 4 characters no longer crash
- TFT campaign missions no longer crash on load
- Casting two spells with the same BuffID no longer causes a crash
- Switching expansions no longer crashes
- \[World Editor\] Player can be added to player groups again without crashing
- Setting Clan Message of the Day no longer causes a disconnect
- Bash tooltip updated from “opponent” to “target”
- Defend correctly allows 60% of piercing damage through when not reflected
- Improved Masonry cost correctly calculated
- Human fast building speed no longer transfers between structures
- Ancient of War damage is consistent between rooted and uprooted
- Allied heroes with shared control appear in the UI again

### Sound

- Muting sound using Ctrl+S or Ctrl+M while a unit is selected no longer triggers the hotkeys for Stop and Move
- All ambient sounds return after re-enabling sounds during gameplay
- Resolved sound volume issues for certain spells and ambient footsteps
- Game sound remains when the client is not in focus

### Data

- Map veto preferences are saved between sessions
- Imported files in custom campaigns no longer silently corrupt on save
- SharedModels/TeamGlow00.tga no longer fails to load
- RoC campaign data no longer includes TFT balance changes
- Dirt and grass cliff tiles are no longer replacing other tiles
- Empty strings in the Italian local no longer display &lt;sp/&gt;
- Numerical tooltips in French, German, Italian, Polish, Russian, and Spanish match English entries
- (4)SynergyBigPaved has the correct file extension
- \[World Editor\] Abilities with no buff ID no longer stack indefinitely

## Balance Changes

- <span class="patch-change-nerf" aria-label="Nerf">−</span> Far Sight was intended to be 2700 AoE at level 3
- <span class="patch-change-buff" aria-label="Buff">+</span> Meat Wagons' Disease Cloud now deals 2 damage per second

## Map Updates

- (2)Amazonia
  - Kobold Taskmasters now drop Level 2 Permanent items instead of Level 2 Charged items
  - Creep camps no longer agro other creep camps

- (2)SwampedTemple
  - Removed hidden unbuildable terrain
  - Removed locations where towers could be built on cliffs
  - Corrected map description

- (2)Road to Stratholme LV
  - Removed a location where units could be dropped and not attacked

- (4)TwistedMeadows
  - Tree locations reverted to 1.29
  - Goblin Laboratories have a tree within range for Wisps
  - Adjusted all starting locations to allow for optimal building placement

## External Links

- [Patch Notes](<https://us.battle.net/forums/en/bnet/topic/20769157313>).
- [NetEase release](<http://war3.replays.net/news/page/20180921/25378.html>).

### Articles

- 2018-10-05 \| <img src="https://liquipedia.net/commons/images/thumb/5/5e/Gb_hd.png/36px-Gb_hd.png" alt="United Kingdom" width="36" height="24" /> [Patch 1.30 - The Human Race in Turmoil](<https://warcraft3.info/articles/197/patch-130-the-human-race-in-turmoil>) by [Ugrilainen](<https://liquipedia.net/warcraft/Ugrilainen>) of [Warcraft3.info](<https://liquipedia.net/warcraft/index.php?title=Warcraft3.info&action=edit&redlink=1>) (trans. <img src="https://liquipedia.net/commons/images/thumb/7/76/Ru_hd.png/36px-Ru_hd.png" alt="Russia" width="36" height="24" /> by sp1n\_and\_roll)

Adapted from [Liquipedia Warcraft](<https://liquipedia.net/warcraft/index.php?title=Patch_1.30.1&oldid=945991>) ([contributors](<https://liquipedia.net/warcraft/index.php?title=Patch_1.30.1&action=history>)) under [CC BY-SA 3.0](<https://creativecommons.org/licenses/by-sa/3.0/>).
