---
title: "2.0.3.23101"
description: "Warcraft III Reforged patch notes for 2.0.3.23101, released September 15, 2025."
---

## General

- Ctrl + C Camera lock will no longer track units that leave a players vision.

## Performance

- Added hints for AMD and Nvidia drivers to use discrete GPUs.

## World Editor

- Fixed an issue with BlizSetAbility\_\_\_\_ natives where they were applying globally instead of locally to abilities.
- Increased the Tileset limit from 16 to 64.
  - Please note that using more tileset textures may significantly increase the load time of the map. Use with caution!
  - This change increases the version number of the .w3e file. Saving a map with this version of the editor will make the map incompatible with older versions.
- Added an option under the Advanced Tab: Preserve Copied Object Height. When enabled, the editor will remember the height an object was copied at when it is pasted.

## Multiplayer

- Fixed an issue on (8)Royal Gardens where the northeast green camps were too close to each other.

## Balance

### Undead

- <span class="patch-change-nerf" aria-label="Nerf">−</span> [Ghoul](<https://liquipedia.net/warcraft/Ghoul>) base damage reduced to 9 (was 10).

### Neutral

- <span class="patch-change-buff" aria-label="Buff">+</span> [Dark Ranger](<https://liquipedia.net/warcraft/Dark_Ranger>) [Drain Life](<https://liquipedia.net/warcraft/Life_Drain>) can no longer target self.

## Bug Fixes

- Fixed a crash that could occur when creating an invalid UberSplat.
- Fixed a crash that would sometimes occur when loading a sound file from a Lua script.
- Fixed several bugs that, in some cases, caused memory to become corrupted, which would then lead to potential random crashes later in the game.
- Fixed an issue where Mouse Buttons were issuing incorrect commands when hovering over the UI.
- Heroes in the Warchasers custom map now have inventory slots.

## External links

- [Patch Notes](<https://us.forums.blizzard.com/en/warcraft3/t/warcraft-iii-reforged-patch-notes-version-203/36567/4>).

Adapted from [Liquipedia Warcraft](<https://liquipedia.net/warcraft/index.php?title=Patch_2.0.3.23101&oldid=1008769>) ([contributors](<https://liquipedia.net/warcraft/index.php?title=Patch_2.0.3.23101&action=history>)) under [CC BY-SA 3.0](<https://creativecommons.org/licenses/by-sa/3.0/>).
