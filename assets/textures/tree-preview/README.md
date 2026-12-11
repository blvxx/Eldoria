# Stage 15 tree preview atlases

These two WebP atlases are used only by the optional tree preview:

- `broadleaf-atlas.webp` — five crop cells: green broadleaf, golden broadleaf, autumn-red, autumn-ochre, and dead tree. Cell bounds: 73×126 at x=0, 76, 152, 228, and 304.
- `conifers-atlas.webp` — two 54×103 conifer cells at x=0 and x=54; the blue-green cell is used for dark zones.

The preview loads these files only when the URL contains `?assetPreview=1`. The normal game renderer is retained as a fallback and remains the default.

## Source and licensing

The sheets were prepared from the user-supplied `World_Textures(1).zip`, specifically the tree textures under `Nature/Trees`. The archive README states that its authors' licenses permit commercial use in games, but the archive does not identify each author, provide source URLs, or include per-asset license files. Treat this as an unverified provenance statement: confirm the individual creator and license/attribution requirements before a public or commercial release.
