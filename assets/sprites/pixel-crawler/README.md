# Pixel Crawler NPC preview assets

This folder contains two lossless WebP atlases prepared from the user-provided **Pixel Crawler - Free Pack 2.11** archive. The selected frames are clothed villagers, tavern keepers, guards/knights, a wizard and a rogue. The atlas excludes the unfinished unclothed Body_A base character.

## Files
- `npc-64.webp` — 384×832; 13 rows of 64×64 frames. Each row has up to six animation frames.
- `npc-32.webp` — 128×96; three rows of 32×32 idle frames (knight, wizard, rogue).

The source pixels are preserved; the atlases are lossless WebP. Rendering disables Canvas image smoothing. Animation uses the game's existing `state.time`; it does not add simulation entities or consume gameplay RNG.

## Preview
Append `?pixelCrawlerNpcPreview=1` to the game URL. Both atlases are loaded only in this opt-in mode. If an atlas fails to load, the original procedural NPC renderer remains active.

The NPCs retain their original IDs, interactions, schedules, positions, collision behavior and labels. This preview changes only their visual draw function.

## Current mapping
- Knight: captain, arena master, guards.
- Wizard: alchemist, healer, enchanter, herbalist and regional elders.
- Rogue: hunter and ash scout.
- Tavern keepers / workers: merchant, innkeepers and swamp trader.
- Villagers: peasant and tavern NPC variants.

Blacksmith, fisherman and the default elder remain on the existing procedural renderer until complete, clothed matching sprite variants are prepared. The unfinished Body_A frames are intentionally not used.

## License and provenance
The source archive includes `Terms.txt` from Anokolisa. Its terms permit modification and use in personal/commercial projects and do not require attribution; redistribution or resale of the asset pack itself is not permitted. Keep the original archive and terms with the project records. See `ASSET_AUDIT.md` for the evaluation of all six submitted packs.
