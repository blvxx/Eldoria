# Stage 16 biome detail preview atlases

These lossless WebP crops are used only by the optional `?biomeDetailPreview=1` mode:

- `ground-flora-atlas.webp` — 256×64; an 8×2 grid of individual transparent 32×32 cells cropped and centered from `World_Textures/Nature/Grass/Vegetation.png`. The top row contains green ground plants, reeds and a flower accent; the lower row contains dry/autumn variants.
- `ground-rocks-atlas.webp` — 128×48; four standalone 32×48 cells cropped from `World_Textures/Nature/Rocks/Rocks.png`, with the source sheet's palette label excluded.
- `shore-rock.webp` — 64×64; cropped from `World_Textures/Tilesets/Terrain/Decorations/Rocks in the Water/Water Rocks_01.png`.

The preview draws details from tile coordinates using a deterministic hash. It does not create world entities or alter collision, movement, world generation, combat or saves. The normal game does not request these assets.

## Source and licensing
The files were cropped from the user-supplied `World_Textures(1).zip`. The archive README makes a general statement permitting commercial use in games, but does not identify individual authors, source URLs or per-asset license files. Treat provenance as unverified and confirm each asset's creator, license and attribution requirements before any public or commercial release.
