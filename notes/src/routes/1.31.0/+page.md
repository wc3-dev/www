---
title: "1.31.0"
description: "Warcraft III The Frozen Throne patch notes for 1.31.0, released May 28, 2019."
---

## Specific Changes &amp; Improvements

- Integrated Direct3D 11 and Metal graphic APIs
- Added 64 bit support for Windows and Mac
- Dropped 32 bit support for Mac
- Sounds are disabled when the client is not active
- Expanded supported window modes within Options
- See World Editor Updates for more details on many additions and improvements including beta support for Lua
- Join the fray over in Balance Updates for multiplayer and map pool changes
- Battle.net disabled for Reign of Chaos

<table>
<tbody><tr>
<td><i>Dev Comment:</i> We’ve been encountering non-trivial issues connecting players over Battle.net 155 as we unify the game client - a prime example being disconnects caused by erroneous matches between Chaos and Throne. Custom maps created with RoC data are still playable, this affects melee only. A major benefit to this change is players who owned Reign of Chaos only now have The Frozen Throne.
</td></tr></tbody></table>

## Bug Fixes

- Triggers won’t be lost during saves (Thank you, Bribe)
- 256 bones are available (Thank you, Retera)
- Custom movies play correctly (Thank you, Gustafsson)
- DBZ Tribute Elite 2.5.1g no longer causes desyncs
- Builders\_and\_Fighters\_CFVers\_1.08 no longer causes desyncs
- Char Def 4 3.0 Fix 5 English loads
- HM RPG v7.00 loads
- NCD6.9 ENG Dannebox loads
- Maps no longer download again with each patch
- Sound data no longer transferred between maps
- Commands issued while a unit is affected by Possession no longer trigger after control is restored
- Switching window focus with Open Broadcaster Software running no longer causes freezes
- Combat and death sounds are no longer played globally for observers
- Movement speed and attack speed data labels are no longer reversed for Envenomed Spear in the editor
- Disease Cloud will now stack properly when using custom buff data
- Runed Bracer’s tooltip now accurately describes that it reduces spell damage, not magic damage

## Known Issues

- Mac clients are not able to take screenshots
- Lua errors report the wrong line number
- Mac requires legacy CD keys to launch
- Arranged teams are not available

## Command Line Changes

- The ‘/’ command line argument flag is no longer supported (use ‘-’ instead)
- Removed: -nativefullscr (Replacement: -windowmode fullscreen)
- Removed: -fullscreen (Replacement: -windowmode windowedfullscreen)
- Removed: -window (Replacement: -windowmode windowed)
- Removed: -swtnl (Replacement: nothing, Warcraft uses hardware texture and lighting)
- Removed: -d3d (Replacement: -graphicsapi Direct3D9 \[May be removed in the future\])
- Remvoed: -opengl (Replacement: -graphicsapi OpenGL \[May be removed in the future\])

## Registry Changes

- Removed: “Gfx Fullscreen” (Replacement: the window mode is now stored in the preferences)
- Removed: “Gfx OpenGL” (Replacement: -graphicsapi OpenGL on the command line)
- Removed: “Gfx SwTNL” (Replacement: nothing, Warcraft uses hardware texture and lighting)

## World Editor Updates

<dl><dd><ul><li>(Beta) Added Lua as a supported scripting language. To create a Lua map:</li></ul>
<dl><dd><ul><li>1.Create a blank map</li>
<li>2.Open Scenario &gt; Map Options</li>
<li>3.Select Lua from the Script Language dropdown</li>
<li>Maps save in the selected language</li>
<li>Maps that are written only in standard libraries can switch to Lua</li>
<li>Maps that use custom script will have to disable all custom triggers before conversion</li></ul></dd></dl>
<ul><li>(Beta) Object modification system API allows new changes to many items, abilities, units and more at run-time.</li></ul>
<dl><dd><ul><li>Maps can be saved and loaded as folders (as well as MPQs)</li></ul>
<dl><dd><ul><li>The map structure can now be updated outside of the editor (such as adding files). In the editor go to File &gt; Save As and then select to save the map as a directory or an MPQ. This feature coupled with auto-import allows maps to be manipulated and developed by multi-person teams more easily.</li></ul></dd></dl>
<ul><li>Loose files in a map are now auto-imported in World Editor</li></ul>
<dl><dd><ul><li>Historically, an imported file would be noted in the .imp file. Loading the map only load/save files that were stored in the import file. Auto-import loads and save files that are stored in the map folder automatically. This also makes manipulation of map files outside the editor possible.</li></ul></dd></dl></dd></dl></dd></dl>

- Added support for many popular community created functions
- Added Custom User Interface functions to allow map makers to add, remove, and adjust UI frames
- When saving a map as an MPQ, the editor no longer saves file times to make maps deterministic
- The editor now creates a backup map file on save
- The data layout in CASC has changed, each directory with the “.w3mod” suffix acts as an overlay for the engine
- Maps are .w3mods with a different extension (.w3m or .w3x) which allows us to support maps that contain all locales in one map
- Folders can now be nested in the Trigger Editor
- Globals are now part of the trigger tree, and can be put in relevant categories
- Doodad height is now an adjustable property (Requires “Reset Fixed Object Heights” disabled)
- When creating new objects in the object editor you are now given the option to customize it
- Scripts can now detect when any unit is damaged
- Scripts can now detect and modify the damage done before armor
- Scripts can now detect and modify the attack type, damage type, and weapon type (Note, modifying these only works in the pre-armor event)
- GroupAddUnit/GroupRemoveUnit now returns true/false if a unit was added/removed
- More group manipulation natives (BlzGroupAddGroupFast, BlzGroupRemoveGroupFast, BlzGroupGetSize, BlzGroupUnitAt)
- Bitwise functions (BlzBitOr, BlzBitAnd, BlzBitXor)
- When JassHelper is enabled, it now only shows the JassHelper error dialog
- Removed deadzone when using the editor on widescreen displays
- Tooltip Previewer displays how text will appear in game
- BlzSetAbilityResearchExtendedTooltip now displays the correct string
- BlzGetLocalUnitZ now returns the correct height
- Setting Use Custom Color to True for the waterfall doodad no longer causes a crash
- Units given custom spellcaster icons do not crash the game client when selected
- Certain custom models are no longer lost due to textures being relocated in the game
- Items have a new field, Stock Initial After Start Delay. This allows mapmakers to specify how much of an item starts in stock on a shop if it has an initial start delay.

## Balance Updates

### Orc

<dl><dd><ul><li><b><a href="https://liquipedia.net/warcraft/Blademaster">Blademaster</a></b></li></ul>
<dl><dd><ul><li><i>Windwalk</i></li></ul>
<dl><dd><ul><li>Cooldown now occurs when Windwalk breaks</li>
<li>Reduced the cooldown of Windwalk from 5 seconds to 2 seconds across all levels</li></ul></dd></dl>
<ul><li><i>Critical Strike</i></li></ul>
<dl><dd><ul><li>Now benefits from all damage once again, not just base damage</li></ul></dd></dl></dd></dl></dd></dl>

<table>
<tbody><tr>
<td><i>Dev Comment:</i> Reducing Critical Strike’s damage sources lowered overall burst, and had the downside of making his stats unclear. The Blademaster was also able to strike and fade away without recourse if Windwalk was activated 5 seconds prior to get attacking. These changes increase the Blademaster’s damage, but leaves him vulnerable to counterattack.
</td></tr></tbody></table>

<dl><dd><ul><li><b><a href="https://liquipedia.net/warcraft/Kodo_Beast">Kodo Beast</a></b></li></ul>
<dl><dd><ul><li>Devour can target Mountain Giants without Resistant Skin</li></ul></dd></dl></dd></dl>

<dl><dd><ul><li><b><a href="https://liquipedia.net/warcraft/Tauren">Tauren</a></b></li></ul>
<dl><dd><ul><li><i>Pulverize</i></li></ul>
<dl><dd><ul><li>Tauren now start with a reduced Pulverize that deals 20 damage</li>
<li>The Pulverize upgrade has been changed to “Upgrade Pulverize,” which increases the damage of Pulverize to 60</li>
<li>Upgrade Pulverize lumber cost reduced from 250 to 225 lumber</li></ul></dd></dl></dd></dl></dd></dl>

<table>
<tbody><tr>
<td><i>Dev Comment:</i> Prior changes made the Tauren Totem easier to construct early, but it is still rare to see Tauren on the battlefield. This change is intended to make your first few Tauren more viable to takeover your front line. Reducing the upgrade’s lumber cost also helps with the transition. Overall, your upgrade cost is similar to a fully upgraded Knight or Abomination.
</td></tr></tbody></table>

<dl><dd><ul><li><b><a href="https://liquipedia.net/warcraft/Template:SpellCard/Aspi">Spiked Barricades</a></b></li></ul>
<dl><dd><ul><li>Reduced the number of upgrade levels from 3 to 2</li>
<li>Tier 1 is 5 base damage + 20% of the attacker’s damage</li>
<li>Tier 2 is 5 base damage + 50% of the attacker’s damage</li></ul></dd></dl></dd></dl>

<table>
<tbody><tr>
<td><i>Dev Comment:</i> Spiked Barricades has not had much of a role in high level 1v1 games. Giving the upgrade extra percentage based damage increases the effectiveness against late game units, and reducing upgrade level count should help with it coming online faster. This does make the upgrade more complex, so we look forward to hearing feedback about this direction.
</td></tr></tbody></table>

### Human

<dl><dd><ul><li><b><a href="https://liquipedia.net/warcraft/Knight">Knight</a></b></li></ul>
<dl><dd><ul><li><i>New Upgrade: Sundering Blades</i></li></ul>
<dl><dd><ul><li>Researched at the Barracks</li>
<li>Requires Castle, Lumber Mill, and Blacksmith</li>
<li>100 gold / 100 lumber / 40 second research time</li>
<li>Increases Knight’s damage against Medium armor by 15%</li></ul></dd></dl></dd></dl></dd></dl>

<table>
<tbody><tr>
<td><i>Dev comment:</i> While the Knight is quite formidable in single combat with other units, we wanted to improve its role vs medium armor further than the default damage bonus of 150%. This allows Knights to be more threatening vs ranged units they chase down, such as Crypt Fiends, and increases their ability to fight against Mountain Giants.
</td></tr></tbody></table>

<dl><dd><ul><li><b><a href="https://liquipedia.net/warcraft/Paladin">Paladin</a></b></li></ul>
<dl><dd><ul><li>Equipping Orbs no longer slows attack speed when attacking air units</li></ul></dd></dl></dd></dl>

<dl><dd><ul><li><b><a href="https://liquipedia.net/warcraft/Animal_War_Training">Animal War Training</a></b></li></ul>
<dl><dd><ul><li>Knight base Hit Points increased by 50</li>
<li>Gryphon Rider base Hit Points increased by 50</li>
<li>Dragonhawk Rider base Hit Points increased by 50</li>
<li>Animal War Training provides 100 Hit Points, down from 150</li>
<li>Animal War Training lumber cost reduced from 175 to 125</li></ul></dd></dl></dd></dl>

<table>
<tbody><tr>
<td><i>Dev comment:</i> This change is intended to help Human players transition to their Tier 3 units. Increasing base hit points should help reduce the reliance on Animal War Training, and reducing the lumber cost should slightly help the overall transition to these units.
</td></tr></tbody></table>

<dl><dd><ul><li><b><a href="https://liquipedia.net/warcraft/Control_Magic">Control Magic</a></b></li></ul>
<dl><dd><ul><li>Additional mana cost up from 35% to 45%</li></ul></dd></dl></dd></dl>

<table>
<tbody><tr>
<td><i>Dev comment:</i> We had reduced the additional mana cost of this ability to promote its usage, but it ended up inhibiting more strategies than it promoted.
</td></tr></tbody></table>

<dl><dd><ul><li><b><a href="https://liquipedia.net/warcraft/Orb_of_Fire">Orb of Fire</a></b></li></ul>
<dl><dd><ul><li>Bonus Damage reduced from 10 to 7</li>
<li>No longer gives area of effect damage</li>
<li>New effect: Decreases the effectiveness of healing abilities and hit point regeneration by 35% for 3 seconds</li></ul></dd></dl></dd></dl>

<table>
<tbody><tr>
<td><i>Dev comment:</i> By shifting the Orb of Fire into an anti-healing role, Human players will be better equipped to focus fire enemy units in the late game against powerful healers like the Death Knight. This should benefit late game unit combinations such as Riflemen, casters, and Gryphons. Its effectiveness is not determined by a unit’s raw stats, so it should be viable for ranged and melee heroes.
</td></tr></tbody></table>

### Night Elf

<dl><dd><ul><li>Ultravision is now applied to Mountain Giants, Spirits of Vengeance, and Avatars of Vengeance</li></ul></dd></dl>

<dl><dd><ul><li><b><a href="https://liquipedia.net/warcraft/Demon_Hunter">Demon Hunter</a></b></li></ul>
<dl><dd><ul><li><i>Mana Burn</i></li></ul>
<dl><dd><ul><li>Mana cost reduced from 60 to 50 across all levels</li></ul></dd></dl></dd></dl></dd></dl>

<table>
<tbody><tr>
<td><i>Dev Comment:</i> While part of the lower usage of DH is due to the popularity of Keeper, we also agreed with feedback that the increased cost of Mana Burn was a factor.
</td></tr></tbody></table>

<dl><dd><ul><li><b><a href="https://liquipedia.net/warcraft/Druid_of_the_Claw">Druid of the Claw</a></b></li></ul>
<dl><dd><ul><li><i>Base Stats</i></li></ul>
<dl><dd><ul><li>Minimum damage in bear form increased from 22 to 23</li></ul></dd></dl></dd></dl></dd></dl>

<table>
<tbody><tr>
<td><i>Dev comment:</i> Prior nerfs were in response to feedback that Druids of the Claw were… overbearing… at Tier 3. They stopped mauling structures as badly, but their role became fuzzy with the preeminence of Mountain Giants. This is a small change - Night Elf has been doing well at a high level lately - but is intended to sweeten the honey pot when you decide to feed these beasts.
</td></tr></tbody></table>

<dl><dd><ul><li><b><a href="https://liquipedia.net/warcraft/Glaive_Thrower">Glaive Thrower</a></b></li></ul>
<dl><dd><ul><li><i>Vorpal Glaives Upgrade</i></li></ul>
<dl><dd><ul><li>Now increases projectile speed from 1400 to 2000</li>
<li>No longer guaranteed to hit its primary target</li>
<li>No longer changes to do damage in a line, instead Glaive Throwers keep their pre-upgrade circular area of effect damage</li></ul></dd></dl></dd></dl></dd></dl>

<table>
<tbody><tr>
<td><i>Dev comment:</i> We were not happy with Vorpal Glaives homing ability always inflicting full damage to the target. The upgrade now increases the Glaive’s speed, but returns to having a chance to miss - similar to other siege weapons. This leans into the Glaive Thrower’s personality of being a high velocity siege weapon while fixing the bug.
</td></tr></tbody></table>

<dl><dd><ul><li><b><a href="https://liquipedia.net/warcraft/Hippogryph_Rider">Hippogryph Rider</a></b></li></ul>
<dl><dd><ul><li><i>Base Stats</i></li></ul>
<dl><dd><ul><li>Base hit points increased from 780 to 785</li></ul></dd></dl></dd></dl></dd></dl>

<table>
<tbody><tr>
<td><i>Dev comment:</i> The Hippogryph Rider is a merge of both the Hippogryph and Archer, this means they share hit points as well. This should have minimal balance impact beyond making it more consistent with their individual hit points.
</td></tr></tbody></table>

<dl><dd><ul><li><b><a href="https://liquipedia.net/warcraft/Keeper_of_the_Grove">Keeper of the Grove</a></b></li></ul>
<dl><dd><ul><li><i>Base Stats</i></li></ul>
<dl><dd><ul><li>Night vision radius reduced from 900 to 800</li>
<li>Base Intelligence reduced from 19 to 18</li></ul></dd></dl>
<ul><li><i>Tranquility</i></li></ul>
<dl><dd><ul><li>Invulnerability duration reduced from 3 seconds to 1</li></ul></dd></dl>
<ul><li><i>Force of Nature</i></li></ul>
<dl><dd><ul><li>Treant base damage reduced from 15 to 14</li></ul></dd></dl></dd></dl></dd></dl>

<table>
<tbody><tr>
<td><i>Dev Comment:</i> Keeper has become the pick following his buffs in earlier patches. We are dialing him back some to help promote other heroes - as diverse hero options is one of the best ways to mix up gameplay. The night vision reduction reverts an unintended change.
</td></tr></tbody></table>

### Undead

<dl><dd><ul><li><b><a href="https://liquipedia.net/warcraft/Gargoyle">Gargoyle</a></b></li></ul>
<dl><dd><ul><li><i>Base Stats</i></li></ul>
<dl><dd><ul><li>Movement Speed increased from 350 to 375</li>
<li>Gold Cost reduced from 185 to 175</li></ul></dd></dl></dd></dl></dd></dl>

<table>
<tbody><tr>
<td><i>Dev Comment:</i> Raising the speed of Gargoyles above ground units allows them to better pick off retreating enemies or intercept reinforcements trickling into the main force. They are still slower than the anti-air units designed to counter them though. Reducing their cost makes them a bit more competitive choice with Crypt Fiends.
</td></tr></tbody></table>

<dl><dd><ul><li><b><a href="https://liquipedia.net/warcraft/Necromancer">Necromancer</a></b></li></ul>
<dl><dd><ul><li><i>New Spell Order</i></li></ul>
<dl><dd><ul><li>Cripple → Raise Dead → Unholy Frenzy</li></ul></dd></dl>
<ul><li><i>Cripple</i></li></ul>
<dl><dd><ul><li>Now 85 mana</li>
<li>Reduces movement speed by 75%, reduces attack speed by 10%, and reduces attack damage by 35%</li></ul></dd></dl>
<ul><li><i>Unholy Frenzy</i></li></ul>
<dl><dd><ul><li>Renamed to Incite Unholy Frenzy</li>
<li>Sacrifices a target friendly Undead unit</li>
<li>All nearby non-mechanical units gain Unholy Frenzy - including neutral and enemy units</li>
<li>Raised to 175 mana</li>
<li>Added a 5 second cooldown</li>
<li>Ability area of effect is 250</li>
<li>Attack speed bonus reduced from 75% to 50%</li></ul></dd></dl>
<ul><li><i>Skeletal Mastery</i></li></ul>
<dl><dd><ul><li>Now requires Necromancer Adept Training to unlock</li></ul></dd></dl></dd></dl></dd></dl>

<table>
<tbody><tr>
<td><i>Dev Comment:</i> Currently Necromancers must be produced in large numbers right away in order to summon many skeletons, as their single target spells are locked behind the Necromancer training upgrades. This commitment to Necromancers can be problematic as the opposing player has a large window to scout and prepare. We want to address this by rearranging and revamping the skills of the Necromancer so that producing a few early on can provide value right away while massing them later still lets players summon a large skeleton army.
</td></tr></tbody></table>

<dl><dd><dl><dd><ul><li><i>Ghoul Frenzy</i></li></ul>
<dl><dd><ul><li>Increase attack speed bonus from 25% to 35%</li></ul></dd></dl></dd></dl></dd></dl>

<table>
<tbody><tr>
<td><i>Dev Comment:</i> Currently, this upgrade makes Ghouls not quite strong enough to make up for how poorly they trade vs the other race’s similarly upgraded units. Increasing the attack bonus by 10% changes a number of unit relations to better favor Ghouls in direct combat. Additionally, the change to Necromancers having Cripple right away should also assist Ghoul effectiveness at Tier 2.
</td></tr></tbody></table>

<dl><dd><ul><li><b><a href="https://liquipedia.net/warcraft/Ritual_Dagger">(New Item) Ritual Dagger</a></b></li></ul>
<dl><dd><ul><li><i>Shop Details</i></li></ul>
<dl><dd><ul><li>Bought from Tomb of Relics</li>
<li>Available at Tier 1</li>
<li>125 Gold, 2 Charges</li>
<li>Stock 1</li>
<li>90 second restock time</li></ul></dd></dl>
<ul><li><i>Item Details</i></li></ul>
<dl><dd><ul><li>Sacrifices a friendly Undead unit to heal 100 hit points to all friendly non-mechanical units</li>
<li>Damage interrupts regeneration</li>
<li>5 second cooldown between charges</li>
<li>400 cast range</li>
<li>300 effect radius</li></ul></dd></dl></dd></dl></dd></dl>

<table>
<tbody><tr>
<td><i>Dev Comment:</i> With this item the Undead race will have access to an early game healing effect outside of the Death Knight. Using in conjunction with Rod of Necromancy or Crypt Lord Beetles gives more viability to creep and fight early game. We added the interrupt from damage to match the intent of a recovery mechanism between fights.
</td></tr></tbody></table>

### Neutral Units

<dl><dd><ul><li><b><a href="https://liquipedia.net/warcraft/Dark_Ranger">Dark Ranger</a></b></li></ul>
<dl><dd><ul><li><i>Life Drain</i></li></ul>
<dl><dd><ul><li>Life Drain now applies the Dark Minion effect of the current rank of Black Arrow (Requires at least 1 point in Black Arrow)</li></ul></dd></dl></dd></dl></dd></dl>

<table>
<tbody><tr>
<td><i>Dev comment:</i> Drain Life and Black Arrow didn’t synergize. Black Arrow’s short debuff meant Drain Life was unlikely to result in a Dark Minion. This change benefits Drain Life by letting it gain the intended effect - but not damage bonus - of Black Arrow.
</td></tr></tbody></table>

<dl><dd><ul><li><b><a href="https://liquipedia.net/warcraft/Alchemist">Alchemist</a></b></li></ul>
<dl><dd><ul><li><i>Healing Spray</i></li></ul>
<dl><dd><ul><li>Cooldown increased from 0 to 6 seconds</li></ul></dd></dl>
<ul><li><i>Acid Bomb</i></li></ul>
<dl><dd><ul><li>Level 1: Primary damage reduced from 6 to 5, and secondary damage reduced from 4 to 3</li>
<li>Level 2: Primary damage reduced from 11 to 10, and secondary damage reduced from 7 to 6</li></ul></dd></dl>
<ul><li><i>Transmute</i></li></ul>
<dl><dd><ul><li>Bonus gold granted reduced from 125% to 100%</li></ul></dd></dl></dd></dl></dd></dl>

<table>
<tbody><tr>
<td><i>Dev Comment:</i> The Alchemist continued to be too well rounded. Healing Spray’s cooldown is now in line with similar abilities - such as Blizzard - and we are reducing some of his early to mid game damage compared to other damage dealer heroes. Reducing Transmute is aimed at late game where it over-performed in teams and FFA.
</td></tr></tbody></table>

<dl><dd><ul><li><b><a href="https://liquipedia.net/warcraft/Firelord">Firelord</a></b></li></ul>
<dl><dd><ul><li><i>Soul Burn</i></li></ul>
<dl><dd><ul><li>Mana cost reduced from 85 to 65</li>
<li>Level 1: Damage reduced from 125 to 80</li>
<li>Level 2: Damage reduced from 270 to 200</li>
<li>Level 3: Damage reduced from 450 to 340</li></ul></dd></dl></dd></dl></dd></dl>

<table>
<tbody><tr>
<td><i>Dev Comment:</i> We are trying out a new direction for Soul Burn. The Firelord had a lot of mana tension between his 3 active abilities. This aims to reduce some of the mana tension so Soul Burn’s attack damage reduction and single target silence are more impactful to play.
</td></tr></tbody></table>

<dl><dd><ul><li><b><a href="https://liquipedia.net/warcraft/Pandaren_Brewmaster">Pandaren Brewmaster</a></b></li></ul>
<dl><dd><ul><li><i>Breath of Fire</i></li></ul>
<dl><dd><ul><li>Level 1: Increased damage from 5 to 7</li>
<li>Level 2: Increased damage from 10 to 14</li>
<li>Level 3: Increased damage from 15 to 21</li></ul></dd></dl></dd></dl></dd></dl>

<table>
<tbody><tr>
<td><i>Dev Comment:</i> The Brewmaster’s role as an area of effect damage dealer was overshadowed by other heroes after his previous round of changes. As the main role of the Brewmaster, we wanted to bring the panda-monium back to his kit.
</td></tr></tbody></table>

### General Items

<dl><dd><ul><li><b><a href="https://liquipedia.net/warcraft/Boots_of_Speed">Boots of Speed</a></b></li></ul>
<dl><dd><ul><li>Removed from the default creep camp drop table</li>
<li>Starts with 2 stock on Goblin Merchants after initial cooldown</li></ul></dd></dl></dd></dl>

<table>
<tbody><tr>
<td><i>Dev comment:</i> The primary goal here was to prevent network connectivity wars for the first purchase. Moving Boots of Speed out of the default creep drop table is experimental. It’s one of the last items that can be bought at the Goblin Merchant and dropped by creeps, and by increasing the starting stock the item should naturally be more available to both players.
</td></tr></tbody></table>

<dl><dd><ul><li><b><a href="https://liquipedia.net/warcraft/Cloak_of_Shadows">Cloak of Shadows</a></b></li></ul>
<dl><dd><ul><li>Heroes carrying this item can now Shadowmeld during the day as well as at night</li>
<li>Using this Hide ability also works with units that have Shadowmeld</li></ul></dd></dl></dd></dl>

<table>
<tbody><tr>
<td><i>Dev comment:</i> Currently Cloak of Shadows has low desirability among many players. It also is one of the few items that deactivates for portions of the game without player input. Making it usable during the day should give it more flexibility.
</td></tr></tbody></table>

<dl><dd><ul><li><b><a href="https://liquipedia.net/warcraft/Crystal_Ball">Crystal Ball</a></b></li></ul>
<dl><dd><ul><li>Item level decreased from 5 to 3</li>
<li>Gold price reduced from 500 to 300</li></ul></dd></dl></dd></dl>

<table>
<tbody><tr>
<td><i>Dev comment:</i> At level 5 the Crystal Ball is noticeably less powerful than the other item drop options. It does provide ‘free’ scouting which may be helpful, but perhaps more helpful in the early game than later on.
</td></tr></tbody></table>

<dl><dd><ul><li><b><a href="https://liquipedia.net/warcraft/The_Lion_Horn_of_Stormwind">The Lion Horn of Stormwind</a></b></li></ul>
<dl><dd><ul><li>Devotion Aura effect increased from 1 bonus armor to 2</li></ul></dd></dl></dd></dl>

<dl><dd><ul><li><b><a href="https://liquipedia.net/warcraft/Periapt_of_Vitality">Periapt of Vitality</a></b></li></ul>
<dl><dd><ul><li>Gold price reduced from 350 to 325</li></ul></dd></dl></dd></dl>

<table>
<tbody><tr>
<td><i>Dev comment:</i> The Periapt was the only item in the tier that wasn’t 325 gold.
</td></tr></tbody></table>

<dl><dd><ul><li><b><a href="https://liquipedia.net/warcraft/Ring_of_Protection_%2B2">Rings of Protection</a></b></li></ul>
<dl><dd><ul><li>All levels: Gold price adjusted to be the same as other permanent items of the same level</li>
<li>Level 2: Damage reduction increased from +2 to +3</li>
<li>Level 3: Damage reduction increased from +3 to +4</li>
<li>Level 6: Damage reduction increased from +4 to +5</li>
<li>Level 7: Removed from creep drop tables</li></ul></dd></dl></dd></dl>

<table>
<tbody><tr>
<td><i>Dev comment:</i> We get quite a bit of feedback about the Rings of Protection being under-powered compared to other items in their tier. So we increased the bonus armor they provide by 1. We are removing the highest tier ring as it is often less impactful for heroes who obtain it compared with other options in that tier.
</td></tr></tbody></table>

<dl><dd><ul><li><b><a href="https://liquipedia.net/warcraft/Scourge_Bone_Chimes">Scourge Bone Chimes</a></b></li></ul>
<dl><dd><ul><li>Vampiric Aura effect increased from 15% to 20%</li></ul></dd></dl></dd></dl>

<table>
<tbody><tr>
<td><i>Dev comment:</i> As a baseline, aura items should at least be the same as a level 1 hero ability. Since Devotion Aura and Vampiric Aura were buffed, we are increasing the effect of their respective aura items as well.
</td></tr></tbody></table>

<dl><dd><ul><li><b><a href="https://liquipedia.net/warcraft/Sentry_Wards">Sentry Wards</a></b></li></ul>
<dl><dd><ul><li>Duration decreased from 5 minutes to 3 minutes</li></ul></dd></dl></dd></dl>

<table>
<tbody><tr>
<td><i>Dev comment:</i> High level feedback is that while this item’s duration is already lower than the Witch Doctor’s Sentry Ward already, it still provides too much scouting information overall.
</td></tr></tbody></table>

<dl><dd><ul><li><b><a href="https://liquipedia.net/warcraft/Tome_of_Experience">Tome of Experience</a></b></li></ul>
<dl><dd><ul><li>No longer a random drop from creep camps</li></ul></dd></dl></dd></dl>

<table>
<tbody><tr>
<td><i>Dev comment:</i> Experience comes from the blood of your enemies! We believe one of the core fun parts of Warcraft III melee is the tension between players leveling up their heroes. Tome of Experience changes this by giving the player who finds it a big bump in power but in a way that an opponent cannot prepare for or predict. Since this tome already has reduced effectiveness in late game there was concern that simply reducing its experience amount would make it feel uninteresting late game, while still maintaining its issues early game. So we are going to remove it.
</td></tr></tbody></table>

<dl><dd><ul><li><b><a href="https://liquipedia.net/warcraft/Warsong_Battle_Drums">Warsong Battle Drums</a></b></li></ul>
<dl><dd><ul><li>Now provides the same ‘War Drums’ Command Aura buff as Kodo Beasts</li></ul></dd></dl></dd></dl>

<table>
<tbody><tr>
<td><i>Dev comment:</i> This is currently the only aura item that stacks with a similar aura from one of the playable races. This is a slight nerf to Orc, but it does make the aura items overall more unified and operate without exceptions.
</td></tr></tbody></table>

## Map Pool Changes

- Plunder Isle LV has been removed from 1v1 ladder
- Tirisfal Glades LV has been removed from 1v1 ladder
- Nomad Isles has been added to 1v1 ladder
- Ancient Isles has been added to 1v1 ladder
- Battleground has been removed from 3v3 ladder
- Battleground LV has been added to 3v3 ladder
- Timbermaw Hold (RoC version) has been removed from 3v3 ladder
- Timbermaw Hold (TFT version) has been added to 3v3 ladder
- Blasted Lands has been removed from 4v4 ladder
- Nerubian Passage has been added to 4v4 ladder
- *(2)EchoIsles*
  - Changed terrain around the western green gnoll camp to make it less likely for player units to accidentally walk into it
  - Added trees and rearranged doodads behind Mercenary Camps to make them more equal

- *(2)AncientIsles*
  - Several changes made from original author’s version to make it ladder ready

- *(3)NomadIsles*
  - New map from W3Arena
  - Several changes made from original author’s version to make it ladder ready

- *(8)NerubianPassage*
  - New map from Hive Workshop
  - Small changes made from original author’s version to make it ladder ready

- *(2)NorthernIsles*
  - Natural expansion creep camp changed from 2 Mud Golems, 2 Ogre Warriors and Rock Golem to Ice Troll, Ice Troll Priest, Tuskarr Trapper, and Ogre Magi. Item drop no longer includes a level 2 power up.
  - Red creep camp changed from Blue Drake and 4 Ice Troll Berserkers to Magnataur Reaver, Ogre Magi, Polar Furbolg Shaman, and Ogre Warrior. Item drop now includes a level 2 power up.
  - Goblin Laboratory creep camp changed from 2 Gnoll Wardens and 2 Gnoll Overseers to 2 Tuskarr Sorcerers and Polar Furbolg Tracker. Item drop changed from level 2 permanent and level 2 power up to level 3 permanent.
  - Replaced 1 Gnoll Assassin with Gnoll Warden at Goblin Merchant creep camp
  - Replaced 1 Ice Troll High Priest with Ice Troll Berserker at Marketplace creep camp
  - Replaced 1 Warrior Arachnathid with a Barbed Arachnathid and a Crystal Arachnathid at the Arachnathid creep camp. Also moved the Nerubian Webspinner to the other side of the creep camp. Item drop changed from level 3 permanent and level 1 power up to level 2 permanent and level 2 charged.
  - Added additional fence near Goblin Laboratory and moved expansion back a little into the tree line to improve pathing.
  - Fixed gaps in tree line around the map.
  - Removed 2 stray trees near the top expansion in the river.
  - Removed random frogs around the map and added a frog critter at the orange ogre/tuskar creep camp for each player.
  - Small visual terrain changes and improvements around the map.
  - Shifted the northeast starting location so that it is an optimal distance away from the Gold Mine
  - Changed some terrain on islands in the northwest and southeast to be unbuildable
  - Removed Rock Archway doodads near starting locations to improve visibility

- *(2)PlunderIsle\_LV*
  - Adjusted the position of each starting location and added trees near each starting location to make them more equal

- *(2)SwampedTemple*
  - Compressed the map at the outer edges and reduced playable area size slightly
  - Moved Mercenary Camps further in and removed the tree lines in front of them
  - The Marketplace has been replaced with a Goblin Merchant and moved into the center of the map. Creeps also changed from Furbolg Shaman, Furbolg Tracker, and Furbolg to 2 Ogre Maulers and a Renegade Wizard.
  - Replaced Skeletal Orc with Gnoll Brute for green creep camp adjacent to starting locations
  - Mercenary Camp creeps changed from 2 Spitting Spiders and Giant Spider to Skeleton Warrior, Ogre Magi, and Kobold Geomancer. Item drop changed from level 2 charged to level 2 permanent and level 1 power up.
  - Forest Troll High Priest replaced with Forest Troll Shadow Priest at the natural expansion creep camp
  - Makura Tidecaller replaced with Makura Pooldweller at green creep camp near expansion location. Item drop changed from level 2 power up to Rune of the Watcher.
  - Green Murloc creep camp changed from 2 Mur’gul Cliffruners, Mur’gul Blood-Gill, and Mur’gul Snarecaster to 3 Mur’gul Cliffruners, Murloc Huntsman, and Murloc Flesheater.
  - Green Skeleton creep camp changed from Giant Skeleton Warrior, Skeletal Marksman, and Skeleton Archer to 2 Skeletal Marksman, Skeletal Archer, and Murloc Flesheater, . Item drop changed from level 1 permanent to level 2 charged.
  - Enforcers replaced with Rogues and Brigands replaced with Assassins at the Goblin Laboratory creep camps.
  - Removed Gnoll Brute from creep camp at center Gold Mine
  - Changed the item drop for the Enforcer/Kobold creep camp from level 2 charged to level 1 power up and Rune of Lesser Healing.
  - Creeps at northern Goblin Merchant changed from Renegade Wizard and Kobold Tunneler to Forest Troll Warlord and Forest Troll Shadow Priest.
  - Skeletal Marksman replaced with Burning Archers at red creep camp in northeast
  - Added a nearby tree for each Goblin Laboratory
  - Slightly adjusted the position of the northern Goblin Laboratory and creeps to keep spacing consistent
  - Removed a Barricade doodad from the southern Goblin Laboratory area to keep spacing consistent
  - Reduced the amount of critters and moved critters so they don’t block creeping

- *(2)TerenasStand\_LV*
  - Removed Column doodads in center of map to improve visibility

- *(4)BridgeTooNear\_LV*
  - Shifted the northwest starting location so that it is an optimal distance away from the Gold Mine
  - Removed trees around 3 of the starting locations to make them more equal

- *(4)CentaurGrove*
  - Shifted the east starting location and added trees around multiple starting locations to make them more equal

- *(4)Deathrose*
  - Replaced 2 Rubble doodads with trees near each of the Mercenary Camps

- *(4)FountainOfManipulation*
  - Shifted the northwest starting location so that it is an optimal distance away from the Gold Mine

- *(4)LostTemple (RoC version)*
  - Added some trees near the northern starting location to make wall off distance similar to the other starting locations

- *(4)TidewaterGlades\_LV*
  - Added two trees behind the northern Goblin Laboratory

- *(6)GnollWood (TFT version)*
  - Slightly adjusted some starting locations, added trees, and modified terrain to make all starting locations more equal

- *(6)Monsoon\_LV*
  - Added additional trees near the northeast Mercenary Camp
  - Shifted the east starting location so that it is an optimal distance away from the Gold Mine

- *(6)NeonCity*
  - Replaced one of the Bench Stone doodads near each of the Goblin Laboratories with a tree

- *(6)RollingHills*
  - Added trees near several of the starting locations to make them more equal
  - Removed one rock and shrub doodad, lowered one grid of terrain, and added additional trees nearby the most northern Goblin Laboratory

- *(6)RuinsOfStratholme*
  - Shifted the bottom right starting location up so that it is an optimal distance away from the Gold Mine
  - Added 4 trees behind each of the Mercenary Camps

- *(6)StranglethornVale*
  - Added trees near multiple starting locations to make them more equal

- *(6)ThunderLake\_LV*
  - Added additional trees near the southwest Mercenary Camp

- *(6)TimbermawHold (TFT version)*
  - Added trees near multiple starting locations to make them more equal

- *(8)Battleground\_LV*
  - Added trees near southwest and west starting locations
  - Slightly adjusted position of west and south starting locations
  - Changed target acquisition range of creeps guarding expansion locations to Normal

- *(8)Friends*
  - Slightly adjusted starting locations and added trees so that each starting location is more equal

- *(8)GoldRush*
  - Added trees and slightly modified cliff near the southern Mercenary Camp

- *(8)GolemsInTheMist\_LV*
  - Slightly adjusted some starting locations, added trees, and modified terrain to make all starting locations more equal

- *(8)MarketSquare*
  - Slightly adjusted the position of each of the Mercenary Camps
  - Added 3 trees behind each of the Mercenary Camps

- *(8)Mur’gulOasis\_LV*
  - Shifted the south southeast starting location so that it is an optimal distance away from the Gold Mine
  - Added trees behind each of the Mercenary Camps

- *(8)Sanctuary\_LV*
  - Added two trees behind each of the Mercenary Camps

## External Links

- [Patch Notes](<https://us.forums.blizzard.com/en/warcraft3/t/1-31-0-patch-notes/5721>).

Adapted from [Liquipedia Warcraft](<https://liquipedia.net/warcraft/index.php?title=Patch_1.31.0&oldid=436844>) ([contributors](<https://liquipedia.net/warcraft/index.php?title=Patch_1.31.0&action=history>)) under [CC BY-SA 3.0](<https://creativecommons.org/licenses/by-sa/3.0/>).
