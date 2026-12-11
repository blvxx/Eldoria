# Stage 17 — dungeon texture preview atlas

The optional `?dungeonAssetPreview=1` mode loads `dungeon-tiles-atlas.webp` (96×192).

The atlas uses six 3-cell rows of original 32×32 pixels:
- Cave floor: row 0; cave wall: row 1.
- Crypt floor: row 2; crypt wall: row 3.
- Lava floor: row 4; lava wall: row 5.

Each theme has three deterministic tile variants. The renderer selects variants from tile coordinates, not from the gameplay RNG. The atlas replaces only the floor/wall tile artwork; room generation, tile collision, movement, enemies, traps, decorations, rewards, combat and saves are unchanged. The procedural renderer remains the fallback if the parameter is absent or the atlas fails to load.

## Source assets

Crops are composed from the user-supplied `World_Textures(1).zip`:
- `Individual_Blocks/Floors/floor_022.png`, `floor_003.png`, `floor_004.png`, `floor_018.png`, `floor_019.png`, `floor_008.png`, `floor_025.png`, `floor_005.png`, `floor_006.png`.
- `Individual_Blocks/Walls/wall_027.png` through `wall_035.png`.

No smoothing or resampling was applied to the source pixel art; partial autotile cells are composited onto matching opaque bases so the preview tiles remain fully filled.

## Licensing status

The archive README contains a general statement that original authors' licenses permit commercial use in games, but it does not identify individual creators, source URLs or license files for these particular tiles. The per-asset provenance is therefore **unverified**. Keep this preview opt-in and do not treat these files as release-cleared until each source and license/attribution requirement is confirmed.
