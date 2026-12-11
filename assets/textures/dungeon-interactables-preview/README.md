# Dungeon treasure and portal preview atlas

Opt-in atlas used by Stage 20.

- File: `dungeon-interactables-atlas.webp`
- Canvas: 256×96 px, lossless WebP.
- Portal crops: three 48×64 cells at x=0, 48, 96; y=0. Order: lava/red-orange, crypt/blue, cave/green.
- Chest crops: three 32×32 cells at x=160, 192, 224; y=0. Order: opened cache, closed wooden chest, reinforced chest.
- Original source crops were not resampled inside the atlas; the runtime Canvas renderer draws them with smoothing disabled.

Source files from the user-provided archive:
- `World_Textures/Tilesets/Pixel_Crawler/Dungeon_Tiles.png`: portal rectangles (0,288)-(48,352), (48,288)-(96,352), (96,288)-(144,352).
- `World_Textures/Props/Static/Furniture.png`: wooden crate (736,73)-(752,96), open crate (720,73)-(736,96), metal-framed cache (752,165)-(768,192).

The archive's general licensing statement does not identify the individual author or the per-file license for these source images. Provenance and redistribution terms have not been independently verified. Keep this preview opt-in and do not treat these assets as cleared for public or commercial release.
