# Nature textures

`oak-variants.png` is a compact 2×2 atlas derived from the user-provided `World_Textures` archive:

- Source: `World_Textures/Nature/Trees/Model_01/Size_03.png`
- Each cell: 52×96 px; atlas: 104×192 px
- Top-left: green oak
- Top-right: autumn oak
- Bottom-left: bare/dead tree
- Bottom-right: snow-covered tree

Runtime use: ordinary oak trees select green or autumn art; dry/dead trees use the bare silhouette. A winter/snow flag can select the snow-covered cell. Canvas image smoothing is disabled for crisp pixel edges.

The archive's `README.md` states that the original authors' licenses permit commercial use in games. It does not include per-asset author names or the original license texts, so those should be added if the original source pack's attribution details become available.

If the image fails to load, the game keeps its existing procedural tree renderer.


`pine.png` is a 48×80 crop from `World_Textures/Nature/Trees/Model_02/Size_03.png` (top-middle cell, green conifer). It is used by trees with `kind === 'pine'`; if it fails to load, the procedural pine renderer remains available.


`bush.png` is a 24×24 crop from the first shrub cell in `World_Textures/Nature/Grass/Vegetation.png`. Non-reed bushes use it; berry overlays are still drawn by the game. If the image fails to load, the original procedural bush renderer is used.


`rocks.png` is a 64×48 two-variant atlas from `World_Textures/Nature/Rocks/Rocks.png`. Each 32×48 cell contains a boulder: brown on the left and grey on the right. Dark-zone rocks use the grey variant; ordinary rocks use the brown variant. If the atlas fails to load, the original procedural rock renderer remains available.

`pink-flower.png` is a 16×32 crop from `World_Textures/Nature/Grass/Vegetation.png`. It is used for the existing pink flower color (`#e8a0bf`); other flower colors retain their original rendering. If the sprite fails to load, all flowers continue to use the original procedural renderer.


## Постройки

- `buildings/houses-atlas.png` — атлас 192×96 из трёх уменьшенных до 64×96 вариантов `Buildings/Blue Buildings/House1.png`, `House2.png` и `House3.png`. Используется для четырёх основных зданий деревни Вереск, таверны и рыбацкой хижины. Вывески, дымоходы и кузнечная пристройка остаются игровыми оверлеями.
- `buildings/tower.png` — спрайт 64×128 из `Buildings/Blue Buildings/Tower.png`, используется для башни у восточных ворот.
- Болотно-деревянные дома на сваях намеренно остаются процедурными: готовые синие каменные/деревянные здания не соответствуют их форме. Все процедурные варианты сохранены как fallback при ошибке загрузки ассетов.
