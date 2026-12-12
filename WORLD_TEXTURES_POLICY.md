# World_Textures — immutable asset policy

Owner instruction recorded 2026-12-12.

## Protected resources
All currently integrated resources under `assets/textures/` are treated as finished and immutable.

Do not:
- replace or overwrite an existing texture;
- crop, repaint, recolor, resize, recompress or rename an existing texture;
- move or delete an existing texture or change its path;
- alter an existing texture atlas, preview loader, manifest or renderer behavior as a side effect of another stage.

## Adding new assets
New character, monster, animation or UI experiments must use their own directories (for example `assets/sprites/<pack-name>/`) and unique filenames. They must not write into `assets/textures/`.

The separately supplied `World_Textures(2).zip` is a source library for later review. It does not authorize edits to the already integrated `World_Textures` resources. If additional world assets are ever selected, add them as new, non-conflicting resources and preserve all current files unchanged.

## Stage 27
Stage 27 uses only `assets/sprites/adventurer-modular/adventurer-atlas.webp`. It does not change any `assets/textures/**` path.
