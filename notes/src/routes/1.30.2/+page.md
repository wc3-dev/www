---
title: "1.30.2"
description: "Warcraft III The Frozen Throne patch notes for 1.30.2, released November 30, 2018."
---

## Specific Changes &amp; Improvements

- Installation now supports verification of Reforged pre-purchase or legacy keys
- Added a filter for lobby name
- Added a filter for map name (prefix with @)
- Maps will now be uploaded and downloaded from the cloud
- All custom games from all gateways are now visible in the lobby browser
- Port forwarding is no longer required to host your favorite map for custom games
- Network traffic encrypted
- Updated custom game listing to have all games (for filtering) but list still shows the first 100 games
- Added region filter to custom game filter
- Added auto refresh of game information if less than 100 games on list
- Custom games that are full or cannot be joined are grayed out on games list (refresh to remove)
- Added kick and ban to player menu
- Limited color menu to selectable colors
- For arranged forces, changing player color will change player slot in game list
- Hosts have \* next to their name
- Latency is shown on the right side of player list
- Improved peer-to-peer map transfer to increase download speed
- Game lobby is hosted in the cloud in closest supported data center to host
- Host leaving will not end game

## Host Commands

- !ban \[name\|slot\]
- !unban \[name\|slot\]
- !closeall
- !openall
- !hold \[name\]
- !holds \[name\] \[slot\]
- !swap \[x\] \[y\]
- !abort
- !kick \[name\|slot\]

## Player Commands

- !mute \[name\|slot\]
- !unmute \[name\|slot\]

## Bug Fixes

- Desyncs with certain custom maps resolved
- Observer API outputting accurate information
- Custom sound files with meta data play again
- Breath of Fire translated in Italian
- JASS Mouse Event IDs reverted to pre-1.30.0 order

## Known Issues

- A host leaving a LAN game sometimes removes other players
- Custom Hero Survival has a desync with random ability related to legacy code
- !ban command is not functioning when typed but does function from the drop down menu
- Instantly joining a custom game after it is created will cause errors and prevent the game from being listed for a period of time
- If the host leaves a LAN game all remaining players will instantly be taken to the score screen
- Leaving and rejoining a lobby with full observers can cause a crash if at least one player is on a Mac
- Players may become desynchronized when a custom game starts using The Third War Reborn

## Balance Updates

### Hero Balance Changes

#### [Archmage](<https://liquipedia.net/warcraft/Archmage>)

- Brilliance Aura
  - <span class="patch-change-buff" aria-label="Buff">+</span> Level 3 mana regeneration increased from 1.75 to 2.00 per second

#### [Blood Mage](<https://liquipedia.net/warcraft/Blood_Mage>)

- Flame Strike
  - <span class="patch-change-buff" aria-label="Buff">+</span> Reduced casting delay from 1.33 to .9 on all levels

#### [Paladin](<https://liquipedia.net/warcraft/Paladin>)

- Devotion Aura<sup id="cite_ref-1"><a href="#cite_note-1"><span>[</span>1<span>]</span></a></sup>
  - <span class="patch-change-buff" aria-label="Buff">+</span> Bonus at all levels increased by .5

#### [Keeper of the Grove](<https://liquipedia.net/warcraft/Keeper_of_the_Grove>)

- Force of Nature
  - <span class="patch-change-nerf" aria-label="Nerf">−</span> Treant damage reduced from 16 to 15
- Entangling Roots
  - <span class="patch-change-nerf" aria-label="Nerf">−</span> Level 2: Duration reduced from 5 to 4 seconds
  - <span class="patch-change-nerf" aria-label="Nerf">−</span> Level 3: Duration reduced from 7 to 6 seconds

#### [Warden](<https://liquipedia.net/warcraft/Warden>)

- Base Stats
  - <span class="patch-change-buff" aria-label="Buff">+</span> +1 Intelligence

#### [Pit Lord](<https://liquipedia.net/warcraft/Pit_Lord>)

- Base Stats
  - <span class="patch-change-buff" aria-label="Buff">+</span> +1 Agility

### Orc Balance Changes

#### [Tauren Totem](<https://liquipedia.net/warcraft/Tauren_Totem>)

- Base Stats
  - <span class="patch-change-nerf" aria-label="Nerf">−</span> HP reduced from 1200 to 900

### Human Balance Changes

#### [Priest](<https://liquipedia.net/warcraft/Priest>)

- Base Stats
  - <span class="patch-change-buff" aria-label="Buff">+</span> Mana regeneration increased from .67 to .72

#### [Spell Breaker](<https://liquipedia.net/warcraft/Spell_Breaker>)

- Tech Tree
  - <span class="patch-change-buff" aria-label="Buff">+</span> Control Magic now requires Keep instead of Castle
- Control Magic
  - <span class="patch-change-buff" aria-label="Buff">+</span> Control Magic mana requirement reduced from 45% of enemy HP to 35% of enemy HP

#### [Cannon Tower](<https://liquipedia.net/warcraft/Cannon_Tower>)

- Base Stats
  - <span class="patch-change-buff" aria-label="Buff">+</span> Build time reduced from 75 to 65
  - <span class="patch-change-buff" aria-label="Buff">+</span> Gold cost reduced from 200 to 150

### Night Elf Balance Changes

#### [Huntress](<https://liquipedia.net/warcraft/Huntress>)

- Base Stats
  - <span class="patch-change-nerf" aria-label="Nerf">−</span> Decreased base damage from 16 to 15 (17-19 to 16-18)

#### [Sentinel](<https://liquipedia.net/warcraft/Template:SpellCard/Aesn>)

<ul><li><ul><li><span class="patch-change-nerf" aria-label="Nerf">−</span> Is an upgrade again. 100/100 cost, 20 second research, on Ancient of War, requires Hunters Hall, no longer requires Tree of Ages</li>
<li><span class="patch-change-buff" aria-label="Buff">+</span> Duration increased from 3 minutes to 5 minutes</li></ul></li></ul>

#### [Druid of the Talon](<https://liquipedia.net/warcraft/Druid_of_the_Talon>)

- Base Stats
  - <span class="patch-change-buff" aria-label="Buff">+</span> Gold cost reduced from 150 to 145

#### [Glaive Thrower](<https://liquipedia.net/warcraft/Glaive_Thrower>)

- Base Stats
  - <span class="patch-change-nerf" aria-label="Nerf">−</span> Base damage decreased from 50 to 44

### Undead Balance Changes

#### [Acolyte](<https://liquipedia.net/warcraft/Acolyte>)

- Base Stats
  - <span class="patch-change-nerf" aria-label="Nerf">−</span> Movement speed reduced from 250 to 235

### Items

#### [Wand of Lightning Shield](<https://liquipedia.net/warcraft/Wand_of_Lightning_Shield>)

<ul><li><ul><li><span class="patch-change-nerf" aria-label="Nerf">−</span> Duration reduced from 20 seconds to 10 seconds</li>
<li><span class="patch-change-nerf" aria-label="Nerf">−</span> This reduces total damage from 400 to 200</li></ul></li></ul>

## External Links

- [Patch Notes](<https://us.forums.blizzard.com/en/warcraft3/t/1-30-2-patch-notes/1672>).

### Hotfix

- [1.30.2.11029 hotfix](<https://us.forums.blizzard.com/en/warcraft3/t/1-30-2-patch-notes/1672/97>)
- [1.30.2.11057 hotfix](<https://us.forums.blizzard.com/en/warcraft3/t/1-30-2-hot-fix-2-12-4-2018/2012>)
- [1.30.2.11065 hotfix](<https://us.forums.blizzard.com/en/warcraft3/t/1-30-2-hot-fix-3-12-06-2018/2102>)
- [1.30.2.11113 hotfix](<https://us.forums.blizzard.com/en/warcraft3/t/1-30-2-hot-fix-4/2293>)

### Articles

- 2018-12-01 \| <img src="https://liquipedia.net/commons/images/thumb/5/5e/Gb_hd.png/36px-Gb_hd.png" alt="United Kingdom" width="36" height="24" /> [Patch 1.30.2 Live And Ready... Right?](<https://warcraft3.info/articles/234/patch-1302-live-and-ready-right>) by [Flipi](<https://liquipedia.net/warcraft/index.php?title=Flipi&action=edit&redlink=1>) of [Warcraft3.info](<https://liquipedia.net/warcraft/index.php?title=Warcraft3.info&action=edit&redlink=1>)

## References

<div>
<div><ol>
<li id="cite_note-1"><span><a href="#cite_ref-1">↑</a></span> <span><a href="https://us.forums.blizzard.com/en/warcraft3/t/1-30-2-patch-notes/1672/97">Missed balance update</a></span>
</li>
</ol></div></div>

Adapted from [Liquipedia Warcraft](<https://liquipedia.net/warcraft/index.php?title=Patch_1.30.2&oldid=436846>) ([contributors](<https://liquipedia.net/warcraft/index.php?title=Patch_1.30.2&action=history>)) under [CC BY-SA 3.0](<https://creativecommons.org/licenses/by-sa/3.0/>).
