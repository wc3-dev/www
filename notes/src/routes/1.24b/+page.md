---
title: "1.24b"
description: "Warcraft III The Frozen Throne patch notes for 1.24b, released August 25, 2009."
---

## PC World Editor Changes

- Increased max map file size from 4 MB to 8 MB.
- Added the ability to store hashtable handles in a hashtable.
- Added GetSpellTargetX and GetSpellTargetY natives.
- Added a new base handle type “Agent” of which many types now extend from.
- Added a SaveAgentHandle native which can be used for saving most handle types.
- Added a JASS optimization dealing with global variable change events.

## Fixes

- Fixed a few false positives caused by the "return bug" fix.
- Fixed a crash related to hashtable reference counting.
- “Shadowing” global variables with local variables no longer is possible.
- Fixed a type conversion dealing with operators (i.e. adding a handle with an integer).

## External links

- \[ Patch Notes\].

Adapted from [Liquipedia Warcraft](<https://liquipedia.net/warcraft/index.php?title=Patch_1.24b&oldid=436853>) ([contributors](<https://liquipedia.net/warcraft/index.php?title=Patch_1.24b&action=history>)) under [CC BY-SA 3.0](<https://creativecommons.org/licenses/by-sa/3.0/>).
