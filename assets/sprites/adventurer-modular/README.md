# Adventurer Modular — player sprite preview

This folder contains one optimized lossless WebP atlas prepared from the user-provided `Adventurer_Modular_Unity` archive.

## Atlas layout
- File: `adventurer-atlas.webp`
- Canvas: 384×640.
- Each frame: 48×40 pixels (source frames were 96×80 and reduced 50% with nearest-neighbour sampling).
- 8 columns / 8 frames per clip.
- 16 rows: direction groups in order `down`, `left`, `right`, `up`; within each direction, action rows are `idle`, `run`, `attack1`, `attack2`.

## Preview
Append `?characterSpritePreview=1` to the game URL. The atlas is loaded only in this opt-in mode. The game uses four-direction facing and maps the existing idle, movement and attack animation timers to the corresponding rows. Canvas smoothing remains disabled.

The normal renderer remains in place and is used whenever the preview is disabled or the atlas fails validation/loading.

## What this pack does not include
The submitted archive includes one fixed adventurer outfit. Although the source pack readme mentions a `Modular_Parts` folder, that folder and interchangeable armour/clothing layers are absent from this supplied archive. Therefore this preview does not replace race selection, hair/face customization, equipment overlays, weapon appearance, shields, class looks or save data. Those still use Eldoria's existing character system.

## Source license
The accompanying `LICENSE.txt` is copied from `Docs/License.txt` in the supplied archive. It allows use in personal/commercial game projects and modification, but prohibits standalone resale or redistribution as a game asset and NFT conversion. Credit is optional but appreciated.
