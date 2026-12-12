# Отчёт тестирования

## Последняя GitHub Actions проверка
- Static checks: passed (npm test, генерация CODE_INDEX.md и проверка отсутствия diff).
- Chromium smoke test: успешно пройден в предыдущем запуске после исправления TDZ; повторный прогон после обновления индекса выполняется.
- Первый browser smoke test выявил `Cannot access 'RESOURCES' before initialization`; порядок инициализации исправлен, добавлен regression test.

## ChatGPT DevKit
- Индексатор символов: локально проверен на DevKit HTML; найдено 792 объявления/таблицы.
- Извлечение функции через slice: локальный тест пройден.
- Защита от неоднозначного SEARCH: тест пройден; исходный файл не изменяется.
- Статические тесты локального DevKit: 10/10 passed.
- GitHub Actions CI добавлен; результат удалённого запуска появится после push/commit и запуска workflow.

## Браузерная проверка
- Chromium smoke test включён в GitHub Actions.
- Не объявлять browser QA пройденным до успешного результата workflow.
- Ручная проверка Stage 14.3M (выбор рас, preview, ввод имени, старт) остаётся отдельной задачей.

## Ограничения
- Текущий GitHub `index.html` не заменялся локальной экспериментальной Stage 14.3M.
- Индексатор извлекает объявления по синтаксическим шаблонам; это не полный AST и не граф зависимостей.
- Автоматический patcher требует SEARCH-фрагмент ровно в одном экземпляре, создаёт backup и откатывает файл при провале синтаксической проверки или `npm test`.

## Dev Console — расширение
- Добавлено копирование структурированного отчёта; предусмотрен fallback для браузеров без Clipboard API.
- Отчёт включает версию, дату, окружение браузера, viewport, экран, безопасный QA-пресет, проверки DOM/Canvas, последнюю ошибку и последние 100 записей журнала.
- Имя героя, сохранения и произвольная query-строка в отчёт не включаются.
- Добавлены пресеты `?debug=1&qa=creator` и `?debug=1&qa=appearance`; это диагностические режимы без изменения игрового состояния.
- Chromium smoke test теперь проверяет открытие консоли и формирование отчёта. Результат считается подтверждённым только после зелёного CI.

## Автоматические проверки игровых систем
- Создан `tests/game-systems.test.js`.
- Покрытие контрактов: save v4/v2/v3, backup до перезаписи, PERSIST, нормализация предметов/квестов/экипировки, лимит инвентаря, уникальные ID эссенций и лимит хранилища, стоимость/ограничение усиления эссенций, переходы квеста available → active → ready → claimed, рост уровня и выбор класса на заданном уровне, нормализация мастерства.
- `rollLootTable` исполняется отдельно с детерминированным RNG и проверкой отсутствия мутации входной таблицы.
- Эти проверки не заменяют интеграционную проверку UI и round-trip реального браузерного сохранения; это следующий уровень QA.

## Dev Console — инспектор с вкладками
- Добавлены разделы: обзор, предметы/экипировка, эссенции, квесты, враги.
- Поиск фильтрует содержимое выбранного раздела; выбор вкладки и ввод фильтра не меняют игровые данные.
- Инспектор не выводит имя персонажа и не читает/записывает browser storage.
- `tests/devtools.test.js` проверяет наличие вкладок и фильтра.
- `tests/browser.smoke.cjs` проверяет открытие инспектора, переключение всех вкладок и ввод фильтра в Chromium.
- Итоговая проверка ожидает завершения CI workflow для последнего коммита.

## Регрессия выбора расы
- Chromium smoke test кликает каждую доступную кнопку расы и проверяет, что выбранная кнопка получает `.active`.
- После ввода имени тест проверяет, что «Начать приключение» становится доступной.
- Добавлен единый delegated capture handler для выбора расы; он обновляет выбранную расу и предпросмотр.


## Stage 15 — opt-in tree texture preview (2026-12-11)
- Tested head: `76a6e2480dc3f4233d5b0606d9fd31fa78da22a2`.
- GitHub Actions push run: https://github.com/blvxx/Eldoria/actions/runs/48835802350 — Static checks and Browser smoke test passed.
- GitHub Actions PR run: https://github.com/blvxx/Eldoria/actions/runs/48835812967 — Static checks and Browser smoke test passed.
- Chromium confirms that the preview atlases load at the expected dimensions, that the default game does not request them, and that both oak and conifer sprites are drawn inside the visible forest area. The scene selector requires at least one unobstructed oak canopy and one unobstructed conifer.
- The browser workflow also passed the real save → backup → reload → continue round-trip for save format v4.
- The workflow artifact contains `tree-texture-preview-world.png` for visual review.
- Not yet complete: owner-side manual review of the preview in a normal browser and verification of the individual source/author/license for the supplied texture assets. Preview therefore remains opt-in and PR #6 remains draft.


## Stage 17 — dungeon floor and wall texture preview
- Added a lossless 96×192 atlas with three 32×32 variants per surface/theme for cave, crypt and lava.
- Static tests check the opt-in URL guard, supported theme mapping, fallback calls, atlas presence and non-mutation boundaries.
- Chromium smoke test loads the opt-in atlas, starts a new game, enters all four dungeons and records actual floor and wall sprite draws for each.
- The default browser run asserts that no request is made to `assets/textures/dungeon-preview/` without `?dungeonAssetPreview=1`.
- GitHub Actions PR run #128: Static checks and Browser smoke test passed — https://github.com/blvxx/Eldoria/actions/runs/48855354686.
- Chromium confirmed both floor and wall atlas draws in all four dungeons; the existing save v4 round-trip also passed.
- Manual visual review by the project owner: pending.
- Asset provenance/licensing: not verified per individual source file; keep preview opt-in pending confirmation.


## Stage 18 — dungeon wall props preview
- Текущий head на момент проверок: `e34bdb62c6203bc268013ab27f75ba1a6c3c65fd`.
- GitHub Actions push run #143: Static checks и Browser smoke test прошли — https://github.com/blvxx/Eldoria/actions/runs/48858490815.
- GitHub Actions PR run #144: обе задачи прошли — https://github.com/blvxx/Eldoria/actions/runs/48858502249.
- `npm test`: 46/46 тестов пройдены; `npm run index` и `git diff --exit-code -- CODE_INDEX.md` успешны.
- Chromium подтвердил загрузку atlas 256×32 и фактическую отрисовку знамён/стоек в четырёх подземельях: Goblin Cave 14/14, Crypt 7/7, Dragon Lair 7/14, Ashen Vault 14/21.
- Обычный режим не запрашивает новый atlas; реальный save → backup → reload → continue round-trip формата v4 также прошёл.
- [Browser screenshots artifact](https://github.com/blvxx/Eldoria/actions/runs/48858502249/artifacts/16561213068).
- Проверка внешнего вида владельцем проекта остаётся желательной; индивидуальная лицензия исходных спрайтов всё ещё не подтверждена.


## Stage 19 — dungeon arcane room props preview
- Добавлен opt-in atlas 128×96 с 12 crop-ячейками: зелья, флаконы, книжные артефакты и два вида полок.
- Static regression test проверяет guard параметра, theme mapping, привязку полок к wall cells, отсутствие RNG и мутаций игровых массивов.
- Chromium smoke test проверяет отсутствие сетевого запроса в обычном режиме, размеры atlas и фактическую отрисовку полок и floor props во всех четырёх подземельях.
- CI результаты будут добавлены после первого полного запуска Stage 19 workflow.
- Происхождение/индивидуальная лицензия исходного `Esoteric.png` и ручной визуальный контроль остаются отдельными задачами.


## Stage 19 — dungeon arcane room props preview
- Final tested head: `a92a5e2dcf6b3d752fa54aee9517cd70e6004a36`.
- GitHub Actions push run #151: Static checks and Browser smoke test passed — https://github.com/blvxx/Eldoria/actions/runs/48867694344.
- GitHub Actions PR run #152: both jobs passed — https://github.com/blvxx/Eldoria/actions/runs/48867700300.
- `npm test`: 47/47; `npm run index` and `git diff --exit-code -- CODE_INDEX.md` succeeded.
- Chromium confirmed the 128×96 atlas, no default network request, and actual wall-shelf/floor-prop draws in all four dungeons: Goblin Cave 8/32, Crypt 9/18, Dragon Lair 8/32, Ashen Vault 8/16 (shelves/floor props).
- The real browser save → backup → reload → continue round-trip for format v4 passed.
- [Final Chromium screenshots](https://github.com/blvxx/Eldoria/actions/runs/48867700300/artifacts/16565018577).
- Owner-side visual review remains pending. Per-file author/license provenance for `Esoteric.png` is unverified; preview remains opt-in.


### Stage 19 — final run on current preview head
- Verified source head: `a92a5e2dcf6b3d752fa54aee9517cd70e6004a36`; final report-only commit: `cde7884658ffe3c84cedfe6f31c337665fbf5caf`.
- Push workflow #153: Static checks and Browser smoke test passed — https://github.com/blvxx/Eldoria/actions/runs/48868197912.
- PR workflow #154: both jobs passed — https://github.com/blvxx/Eldoria/actions/runs/48868210564.
- Static suite: 47/47 passed, 0 failures; code index synchronization passed.
- Chromium draw counts: Goblin Cave 7 shelves / 14 floor props; Crypt 14 / 28; Dragon Lair 14 / 56; Ashen Vault 7 / 42.
- Save v4 browser round-trip passed.
- [Latest Chromium screenshots](https://github.com/blvxx/Eldoria/actions/runs/48868210564/artifacts/16565717117).


## Stage 20 — dungeon treasure and portal preview
- Добавлен opt-in atlas 256×96 с тремя цветами портала и тремя состояниями сундука.
- Статический regression test проверяет guard параметра, выбор sprite frames, ограничение dungeon-only и наличие WebP atlas.
- Chromium smoke test проверяет отсутствие сетевого запроса в обычном режиме, фактическую отрисовку порталов трёх тем и закрытого/открытого сундука.
- Проверки GitHub Actions и визуальные скриншоты будут добавлены после первого полного запуска Stage 20 workflow.
- Авторство/индивидуальная лицензия исходных `Dungeon_Tiles.png` и `Furniture.png` и ручной визуальный контроль требуют подтверждения.


### Stage 20 — итоговая проверка актуального head
- Final tested head: `37e4fe4263d85557f62eee3c9a9ab776b77c2db1`.
- GitHub Actions push run #159: Static checks и Browser smoke test passed — https://github.com/blvxx/Eldoria/actions/runs/48872200098.
- GitHub Actions PR run #160: обе задачи passed — https://github.com/blvxx/Eldoria/actions/runs/48872210347.
- Static suite: 48/48 passed, 0 failures; `npm run index` found 825 symbols and `git diff --exit-code -- CODE_INDEX.md` passed.
- Chromium confirmed portal atlas frame selection in every dungeon: Goblin Cave (cave, source x=96), Crypt (crypt, x=48), Dragon Lair (lava, x=0), Ashen Vault (lava, x=0). Closed reinforced and opened chest sprites were drawn in all four dungeons.
- Ordinary game mode requested no Stage 20 atlas. Browser save → backup → reload → continue round-trip for format v4 passed.
- [Stage 20 Chromium screenshots and smoke-test artifacts](https://github.com/blvxx/Eldoria/actions/runs/48872210347/artifacts/16566879100).
- Owner-side visual review remains pending. Individual source/author/license provenance for `Dungeon_Tiles.png` and `Furniture.png` remains unverified; preview is not release-cleared.


## Stage 21 — procedural dungeon atmosphere preview
- Static coverage added for the opt-in flag, cave/crypt/lava palette mapping, deterministic particles, arena exclusions and no gameplay-state mutation.
- Chromium coverage added to capture the actual Canvas theme-wash draw in Goblin Cave, Crypt, Dragon Lair and Ashen Vault.
- The effect uses no additional image assets and should create no new network requests.
- Tested head: `448cb76034bc776c899627f2ae78a30cafaaab34`.
- GitHub Actions push run #165: Static checks and Browser smoke test passed — https://github.com/blvxx/Eldoria/actions/runs/48878396328.
- GitHub Actions PR run #166: Static checks and Browser smoke test passed — https://github.com/blvxx/Eldoria/actions/runs/48878553436.
- Static suite: 49/49 passed, 0 failures; `npm run index` found 826 symbols and `git diff --exit-code -- CODE_INDEX.md` passed.
- Chromium confirmed the correct cave/crypt/lava theme wash in Goblin Cave, Crypt, Dragon Lair and Ashen Vault. The preview remains opt-in and does not request external assets.
- The complete browser suite, including the real save → backup → reload → continue round-trip for format v4, passed.
- [Stage 21 Chromium screenshots and smoke-test artifacts](https://github.com/blvxx/Eldoria/actions/runs/48878553436/artifacts/16570658424).
- Owner-side visual review remains pending; Stage 21 stays opt-in until contrast, readability and frame cost are reviewed in a normal browser.


## Stage 22 — dynamic lighting preview
- Added static regression coverage for the opt-in flag, restoration of Canvas compositing state, single-buffer reuse, deterministic animation and 20/6 source caps.
- Chromium coverage added for torch lights in Goblin Cave/Crypt, crystal lighting in Dragon Lair and local illumination on existing Ash volcanic-water tiles.
- Preview uses no image assets and makes no additional network requests.
- Final CI results and screenshot artifact will be appended after the Stage 22 branch workflow completes.


## Stage 23 — parallax and biome atmosphere preview
- Static regression tests cover the opt-in URL guard, two background layers, three foreground layers, biome palettes, deterministic rendering, 28-pass shadow cap and no gameplay/save mutation.
- Chromium smoke coverage checks the disabled default mode and captures the enabled preview in the main kingdom, swamp and Ash lands. The test moves the hero next to an existing tree to exercise real large-object shadow drawing.
- Final push CI run #187 and PR CI run #188 both completed successfully; static suite: 55/55, `npm run index` generated 828 symbols, and `git diff --exit-code -- CODE_INDEX.md` passed.
- Chromium PR run #188 verified all three open-world biomes: `main` (2 background / 3 foreground layers, 28 soft-shadow passes), `swamp` (2 / 3, 28 passes), and `ash` (2 / 3, 7 passes). The 28-pass cap was respected.
- Real browser save → backup → reload → continue round-trip (schema v4) passed.
- [Chromium screenshots and smoke-test artifact](https://github.com/blvxx/Eldoria/actions/runs/48899536907/artifacts/16581209221).
- Owner-side visual review remains pending; keep the preview opt-in until edge readability and frame cost are reviewed in a normal browser.


## Stage 24 — settlement detail preview
- Static tests cover the opt-in flag, deterministic biome-specific plaza/path patterns, village-only facade accents, reuse of existing torch instances, market decoration and no gameplay/save mutation.
- Chromium smoke coverage checks default-off behavior and enabled preview rendering in all three settlements: main, swamp and Ash. Per-frame preview counters verify paving, existing house facades, street lamps and market stall accents.
- Final push CI run #194, PR CI run #195 and post-merge `main` CI run #196 all completed successfully. Static suite: 61/61; `npm run index` generated 833 symbols; `git diff --exit-code -- CODE_INDEX.md` passed.
- Chromium confirmed all three settlements: main — 120 plaza cells, 20 path cells, 4 facade details, 8 street lamps, 1 market; swamp — 120 / 20 / 3 / 6 / 1; Ash — 120 / 20 / 3 / 6 / 1.
- Real browser save → backup → reload → continue round-trip (schema v4) passed in the post-merge run.
- [Push CI screenshots](https://github.com/blvxx/Eldoria/actions/runs/48903800984/artifacts/16583529903) · [PR CI screenshots](https://github.com/blvxx/Eldoria/actions/runs/48904208418/artifacts/16585770906) · [post-merge `main` screenshots](https://github.com/blvxx/Eldoria/actions/runs/48904589804/artifacts/16585611468).
- Owner-side visual review remains pending; keep the preview opt-in until paving contrast, object overlap and frame cost are reviewed in a normal browser.


## Stage 25 — town-life preview (CI passed)
- Added deterministic, opt-in Canvas animations for existing chimneys, signs, market awnings, idle residents and small ambient events in the three settlements.
- All 66 Node tests pass; `npm run index` and `git diff --exit-code -- CODE_INDEX.md` pass.
- Chromium smoke tests pass in all three settlements. Per-frame fixture counters: Вереск — smoke 9, idle actions 7, awnings 1, signs 4, particles 3; Тихая Заводь — 6, 4, 1, 3, 3; Пепельный дозор — 6, 3, 1, 3, 3. NPC JSON and world collection counts remain unchanged in every settlement.
- The browser save → backup → reload → continue round-trip also passes (save schema v4).
- Screenshots are stored in the `eldoria-browser-smoke` GitHub Actions artifact. CI passed for both push and pull-request runs.
- Owner-side visual review remains pending; preview stays opt-in.


## Stage 26 — world-life preview (CI passed)
- Tested source head: `87a1bd91efb3ab805e0886019f7ef4dbac596e84`.
- GitHub Actions push run #48920494885: Static checks and Chromium browser smoke test passed — https://github.com/blvxx/Eldoria/actions/runs/48920494885.
- GitHub Actions pull-request run #48920502137: both jobs passed — https://github.com/blvxx/Eldoria/actions/runs/48920502137.
- Static suite: 71/71 passed; `npm run index` generated 851 symbols; `git diff --exit-code -- CODE_INDEX.md` passed.
- Chromium verified all three open-world biomes. Each rendered one distant caravan and one bird flock (four birds) using existing road/tree data; world state, NPCs, tiles and player state remained unchanged.
- All four weather variants were exercised: clear (15 motes), rain (16), fog (8) and storm (14). The screenshot artifact includes `world-life-main.png`, `world-life-swamp.png` and `world-life-ash.png`.
- Real browser save → backup → reload → continue round-trip (schema v4) passed.
- [Stage 26 Chromium screenshots and smoke-test artifact](https://github.com/blvxx/Eldoria/actions/runs/48920494885/artifacts/16593064379).
- Owner-side visual review remains pending; preview stays opt-in via `?worldLifePreview=1`.


## Stage 27 — night-life preview (CI passed)
- Tested head: `4f581884f339a8ccfc1bddddd53e331a32f64d1a`.
- GitHub Actions push run #48927190534 and pull-request run #48927194847 both passed static checks and Chromium browser smoke tests.
- Static suite, code-index regeneration and `git diff --exit-code -- CODE_INDEX.md` passed.
- Chromium confirmed night effects in all three biomes: main — 8 existing lamp glows, 4 tree anchors / 12 fireflies; swamp — 6 / 4 / 12; Ash — 6 / 4 / 12.
- In daylight, all three biomes reported `nightFactor: 0`, no lamp glows and no fireflies. NPCs, world collections, tiles, weather and player state remained unchanged.
- Browser save → backup → reload → continue round-trip (schema v4) passed.
- [Stage 27 Chromium screenshots and smoke-test artifact](https://github.com/blvxx/Eldoria/actions/runs/48927194847/artifacts/16595004403).
- Owner-side visual review remains pending; preview stays opt-in via `?nightLifePreview=1`.


## Stage 28 — roadside stories preview (validation pending)
- Added deterministic, opt-in Canvas vignettes near existing road cells: a small campfire/rest area, a simple shelter with bedroll and a supply handcart.
- Up to three sites are selected on unoccupied grass/dark-ground patches beside existing `TILE.PATH` cells; existing camps, outposts, world caches, NPCs, exits and landmarks are protected.
- Sites are cached in a preview-only WeakMap and inserted only into the local Y-sorted render list; no game object collections, collision data, world generation or save schema are changed.
- Static tests and Chromium smoke coverage added for main, swamp and Ash, including screenshots and game-state invariance checks.
- CI validation and owner-side visual review are pending; preview remains opt-in via `?roadsideStoriesPreview=1`.

## Stage 29 — расширение города, камеры и исследование мира
- Реализовано: Вереск 936×1050; 4 новых здания, дополнительная торговая палатка и 4 дополнительные позиции факелов; старый центр VC и существующие NPC не перемещались.
- Размер каждого открытого региона: 80×56 тайлов, 5120×3584 игровых единиц.
- Камера: плавное слежение за игроком; anchorY 0.54; вертикальный коэффициент 0.88; единое обратимое преобразование для render/mouse/lighting.
- Исследование: 10 детерминированных дополнительных тайников максимум на биом, 30 на все биомы; сектор 640; радиус раскрытия 360; обычные, не усиленные сундуки. Старые две находки в каждом регионе оставлены без изменений.
- Баланс: opt-in panel `?balance=1`, собирает время, kills/deaths, damage dealt/taken, XP/gold, spawn/kill distributions. Настройки фактического баланса не изменялись.
- Save schema: v4 без новых полей; worldDiscoveries сохраняет существующий формат.
- CI для коммита `50596591` завершён успешно: `npm test`, `npm run index`, проверка `CODE_INDEX.md`, Chromium browser smoke и save round-trip. [PR run #48932688554](https://github.com/blvxx/Eldoria/actions/runs/48932688554); [артефакты smoke-тестов](https://github.com/blvxx/Eldoria/actions/runs/48932688554/artifacts/16598482022). Остаётся ручная визуальная проверка владельцем проекта и сбор реальных отчётов баланса.
