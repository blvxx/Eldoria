# Asset pack audit — Eldoria

Audit date: 2026-12-12  
Target: browser 2D Action RPG, HTML/Canvas 2D, current procedural NPC/creature renderer.

## Selection

**Primary selected pack: Pixel Crawler — Free Pack 2.11 (Anokolisa).** It has the most cohesive visual set for the current game's settlements and dark-fantasy world: clothed villagers, tavern keepers, guards, a wizard and a rogue, plus environment/building/prop assets. The current stage imports only the character subset into opt-in NPC preview atlases. It does not replace world tiles, player rendering or enemy rendering.

### Pack-by-pack decision

| Submitted archive | Findings | Decision |
|---|---|---|
| Pixel Crawler - Free Pack 2.11 | Broadest cohesive top-down RPG set; multiple completed clothed character roles and environment content. Includes unfinished Body_A base frames. Terms permit use/modification in personal and commercial projects; attribution not required; do not redistribute/resell the pack as an asset pack. | **Selected.** Use completed clothed character sprites for NPC visual preview; retain procedural fallback. Reuse its nature/building/prop subset later only after a focused visual review per biome. |
| NPC_Pack | A repack/extension of the Pixel Crawler style; the Body_A animation sheets are duplicated from the source pack. README says the pack inherits the source pack's terms. | Do not import duplicate files. Keep the source archive as provenance; revisit only if a future version supplies genuinely unique, clothed NPCs. |
| FreeCharactersAnimationsAssetPack | Has a complete soldier with sword/shield and slime with idle, walk, attack, block, death and hurt clips; its license permits personal/commercial use and modification, but not redistribution/resale of the asset itself. Its proportions/style differ from Pixel Crawler and current rigs. | **Reserve for combat animation experiments.** Do not replace current player/enemies until a unified sprite/appearance pipeline exists. |
| Adventurer_Modular_Unity | One modular character, four directions and idle/run/attack animations; license permits use in a game project and modification but not standalone redistribution/resale. | Reserve as a possible directional player prototype. Current avatar creation, race appearance and equipment layering depend on `drawHumanoid`; replacing it now would break those systems. |
| Monsters_Unity_Pack | Orc and skeleton sprite sheets overlap with matching Pixel Crawler characters; hash checks found exact duplicates for those sheets. Other extra frames do not have a clearly supplied per-file license record in the archive. | Do not import duplicates. Hold unique extra frames until their origin and terms are confirmed. Existing enemy renderer remains in place. |
| Free - Raven Fantasy Icons | Large icon library with 16/32/64 px icons. The creator's public terms distinguish the free personal-use version from a commercial/monetized release, for which a paid license is required. | **Do not integrate into the public/monetized build yet.** Obtain the appropriate commercial license first, or use original icons. |

## Stage 26 implementation

- Two optimized lossless WebP atlases are added under `assets/sprites/pixel-crawler/`.
- Completed clothed character rows only: peasant, tavern workers, knight, wizard and rogue.
- The NPC ID mapping is a visual override only. NPC identity, conversation, services, movement, collision, labels and save data remain unchanged.
- Sprite loading is opt-in with `?pixelCrawlerNpcPreview=1`. Standard sessions make no requests for these new atlases.
- If the preview is disabled or an atlas fails to load, the original `drawHumanoid` renderer remains active.
- Tests cover opt-in loading, profile/row mapping, fallback and browser rendering in the three world regions.

## Still missing / recommended custom work

1. **Blacksmiths and fishermen:** complete clothed sprites with hammer/anvil and fishing rod/net. Keep their existing art until they exist.
2. **Elders / alchemists:** optional unique robe, staff, book and potion variants so they do not all share the same wizard silhouette.
3. **Player avatar:** directional 4/8-way sprite set with swappable head, hair, armor, weapon, shield, race silhouettes and equipment layers. None of the packs is a drop-in replacement for the existing appearance system.
4. **Enemy roster:** individual 4/8-way idle/move/attack/hurt/death sets for slime, wolf, boar, spider, scorpion, ghost, toad, ent, hydra, dragon and humanoid factions. Avoid mixing styles until a shared scale/palette guide is agreed.
5. **UI icons:** use original assets or secure the commercial Raven license before using its free icon collection in a monetized build.
6. **World consistency:** review the Pixel Crawler ground/building sets against existing forest, swamp and ash palettes before replacing any terrain. This stage does not change tiles, collision, map generation or balance.

## Release gate

The opt-in preview is a development build, not a finished visual review. Confirm the three regional screenshots and visual scale/contrast in the browser before enabling it by default. Keep the original archives and license files in project records; do not distribute source asset packs separately.
