# Stage 19 — dungeon arcane room props preview

`arcane-room-props-atlas.webp` — lossless WebP atlas 128×96, 4 columns × 3 rows, cells 32×32. Source pixels are cropped without resizing; game rendering uses nearest-neighbour scaling with Canvas image smoothing disabled.

Source: user-provided `World_Textures/Props/Static/Esoteric.png`.

| Cell | Crop `(x,y,w,h)` | Contents |
|---:|---|---|
| 0 | `(0,15,16,19)` | Blue potion |
| 1 | `(0,32,16,19)` | Green potion |
| 2 | `(17,20,12,16)` | Small blue vial |
| 3 | `(17,36,12,16)` | Small green vial |
| 4 | `(0,89,16,24)` | Amber flask |
| 5 | `(32,89,16,24)` | Green flask |
| 6 | `(50,113,12,14)` | Blue spellbook |
| 7 | `(0,158,18,20)` | Open book |
| 8 | `(16,167,18,22)` | Rune tome |
| 9 | `(84,16,22,18)` | Blue potion shelf |
| 10 | `(84,32,22,18)` | Green potion shelf |
| 11 | `(32,126,16,18)` | Parchment |

Cells 9 and 10 are used as wall-mounted shelves. The other cells are drawn as small room-floor clutter. Placement is deterministic and visual-only; no game entities or collisions are created. The atlas is loaded only with `?dungeonArcanePreview=1`; the existing ground/decor renderer remains the fallback if it is unavailable.

## Provenance and licensing

The crop source is the user-provided `World_Textures(1).zip`. Its README makes a general statement that original creators' licenses permit commercial game use, but this file has no creator identity, original source URL or individual license record. Treat provenance as unverified. Confirm the original author, license and attribution requirements before any public or commercial release.
