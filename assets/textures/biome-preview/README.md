# Stage 16 biome detail preview atlases

These lossless WebP crops are used only by the optional `?biomeDetailPreview=1` mode:

- `ground-flora-atlas.webp` — 240×288; cropped from `World_Textures/Nature/Grass/Vegetation.png`. The detail renderer uses the lower flora rows for green plants, reeds and dry vegetation.
- `ground-rocks-atlas.webp` — 96×128; assembled from six 32×64 rock crops in `World_Textures/Nature/Rocks/Rocks.png`.
- `shore-rock.webp` — 64×64; cropped from `World_Textures/Tilesets/Terrain/Decorations/Rocks in the Water/Water Rocks_01.png`.

The preview draws details from tile coordinates using a deterministic hash. It does not create world entities or alter collision, movement, world generation, combat or saves. The normal game does not request these assets.

## Source and licensing
The files were cropped from the user-supplied `World_Textures(1).zip`. The archive README makes a general statement permitting commercial use in games, but does not identify individual authors, source URLs or per-asset license files. Treat provenance as unverified and confirm each asset's creator, license and attribution requirements before any public or commercial release.
