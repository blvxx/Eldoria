# Eldoria — character layer asset contract

This directory is reserved for new, independent player-character layer art. It is not a copy or replacement of the completed World_Textures library.

## Current implementation

Stage 28 composes the player's appearance through procedural Canvas layers. It supports race/body traits, hair, armor, helmet, cape, accessory, weapon and shield choices in the creator and live renderer. No new animated layer atlas is claimed to exist in this directory yet.

## Requirements for future image layers

A compatible art pack must provide matching transparent layers for the same rig and animation grid. Each layer must share:

- identical frame width and height;
- identical frame count, action rows and directional order;
- identical origin, pivot and ground anchor;
- matching body proportions and pixel scale;
- transparent unused pixels without a baked background or shadow;
- explicit source provenance, license text and redistribution restrictions.

Recommended slots: body, hair, armor, helmet, cape, weapon, shield, accessory. Recommended actions: idle, run, attack1, attack2. Recommended directions: down, left, right, up.

Do not composite sheets that differ in frame geometry or animation timing. Validate alignment in a dedicated sprite-lab scene before enabling a pack in gameplay.

## Asset immutability rule

Do not replace, repaint, recolor, crop, resize, recompress, rename, move, delete or overwrite existing resources in assets/textures/**. New art belongs only in this independent directory (or another new assets/sprites/<pack-name>/ folder). A separate user instruction is required before changing any existing integrated texture.
