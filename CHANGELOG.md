## Stage 28 — modular character appearance layers
- Added a normalized appearance schema with independent cosmetic selections for armor, helmet, cape, shield and accessory, alongside existing race, hair, skin and weapon choices.
- Added procedural race/body details, outfit styles, helmet variants, cape lengths, shield finishes and accessories.
- Appearance is now included in PERSIST and save snapshots; older saves without the field receive safe defaults.
- Creator preview and live renderer share the same layer resolver. Cosmetic selections do not alter equipment stats or balance.
- The Stage 27 fixed-outfit atlas now falls back to the procedural renderer whenever a non-default appearance, race, class or visible equipment needs to be shown.
- Added static and Chromium regression coverage for selecting the five modules and verifying creator-to-player-to-save round-trip.
- No new source art was imported; the future image-layer contract is documented under assets/sprites/character-layers/. Existing assets/textures/** remain untouched.

## Stage 27 — Adventurer modular player sprite preview
- Added one optimized lossless WebP atlas containing idle, run, attack1 and attack2 animations in four directions.
- Added an opt-in player sprite adapter with animation-state and direction selection.
- The default build keeps the current procedural player renderer; the atlas loads only with `?characterSpritePreview=1`.
- Existing race selection, appearance data, equipment stats, combat logic, collision, saves and World_Textures assets remain unchanged.
- Added static regression tests and Chromium checks for the atlas, all 16 action/direction combinations, and fallback.
- Confirmed the source archive does not include the promised modular clothing-part folder; the preview uses one fixed outfit until matching layers are supplied.
# История изменений

## Stage 26 — Pixel Crawler NPC asset preview
- Added two optimized lossless WebP atlases prepared from completed clothed Pixel Crawler NPC sprites.
- Added opt-in NPC visual profiles for guards, regional elders, merchants, tavern keepers, villagers, hunters and related roles.
- The standard session does not load the new atlases. Original procedural rendering remains the fallback.
- Added static regression tests and Chromium preview checks for all three world regions.
- Added a pack audit covering the six submitted archives, provenance, usage terms and missing character roles.


## Исправление создания героя — выбор расы
- Добавлен делегированный обработчик клика по `#raceGrid` в capture-фазе как единая точка выбора расы.
- Обновление выбранной расы, визуального выделения, описания и предпросмотра не зависит от индивидуальных обработчиков кнопок.
- Добавлен Chromium regression test: клик по каждой расе, переключение активного состояния и проверка доступности старта после ввода имени.


## Dev Console — вкладки инспектора
- Инспектор состояния разделён на вкладки «Обзор», «Предметы», «Эссенции», «Квесты» и «Враги».
- Добавлен поиск по содержимому выбранной вкладки и активное состояние выбранного раздела.
- Убрано отображение имени героя; инспектор остаётся read-only и не затрагивает сохранения.
- Добавлены статические проверки и Chromium smoke test для навигации по вкладкам и поля фильтра.


## Исправление запуска — Stage 14.3M integration
- Исправлен порядок инициализации ресурсов дополнительных классов и Путника: расширения `RESOURCES`/`STARTER_WEAPON` теперь регистрируются после объявления таблиц.
- Добавлен регрессионный тест на порядок инициализации.

## DevKit — ChatGPT workflow
- Добавлен ARCHITECTURE.md с критическими инвариантами и картой систем.
- Добавлен CODE_INDEX.md: автоматически обновляемый список 791 символа основного HTML.
- Добавлен индексатор кода, извлечение фрагментов символов и строгий SEARCH/REPLACE-патчер с backup и откатом при провале тестов.
- Добавлен AI_WORKFLOW.md с ролями ИИ, шаблоном задачи и форматом баг-репорта.
- Добавлен GitHub Actions CI: статические проверки и Chromium smoke test со скриншотом.
- Основной игровой код и баланс в рамках DevKit не менялись.

## DevKit — 2026-12-11
- Добавлен AGENT.md — единая память проекта для разработчиков и ИИ-агентов.
- Добавлен KNOWN_ISSUES.md — реестр ошибок и технического долга.
- Добавлены статические автотесты и Playwright smoke test.
- Добавлен локальный dev server.

## 13.5.4 — NPC Visibility & Nameplates
- Добавлено динамическое просвечивание дерева при перекрытии персонажа.
- Имена NPC перенесены в отдельный верхний слой, поверх деревьев и декора.
- Подписи получили тёмную подложку, контрастный текст и разнесение при пересечении.
- Маркеры квестов размещаются над табличками NPC.
- Игровой баланс и формат сохранений не менялись.

## 13.5.3 — Visual Clarity
- Настройки визуального рендеринга и постобработки.

## 13.5.2 — Startup Fix
- Исправлена привязка обработчика кнопки рейтингов.

## DevKit — диагностика
- Расширена существующая Dev Console: копирование структурированного отчёта с версией, временем, окружением, безопасными параметрами QA, DOM/Canvas-проверками, последней ошибкой и последними 100 событиями.
- В отчёт намеренно не попадают имя героя, содержимое сохранений и произвольные параметры URL.
- Добавлены URL-пресеты `?debug=1&qa=creator` и `?debug=1&qa=appearance`; они открывают диагностику и не меняют персонажа, игровой мир или сохранения.
- Добавлены статические и Chromium smoke-проверки Dev Console и отчёта.

## Автотесты игровых систем
- Добавлен `tests/game-systems.test.js`: регрессионные проверки контракта сохранений v4 и миграций, резервного копирования, нормализации инвентаря/квестов, уникальности и лимитов эссенций, наград квестов, прогрессии классов/уровней, мастерства и детерминированной таблицы добычи.
- Проверки читают актуальный исходник и тестируют чистую функцию `rollLootTable` с внедрённым RNG; они не запускают игровые награды и не изменяют сохранения.


## Stage 15 — opt-in tree texture preview
- Добавлен отдельный предпросмотр деревьев по URL-параметру `?assetPreview=1`.
- Атласы загружаются только в preview-режиме; в обычной игре новые сетевые запросы не выполняются.
- Дубы поддерживают зелёный/осенние варианты и отдельный сухой силуэт; сосны получают отдельный вариант для тёмных зон.
- При загрузке с ошибкой или до завершения загрузки сохраняется текущий рендерер; ивы и болотные деревья остаются процедурными.
- Генерация мира, коллизии, бой и формат сохранений не менялись.
- Добавлены статические проверки и Chromium smoke-проверка режима preview.

- Браузерный smoke test дополнен запуском новой игры в режиме предпросмотра, проверкой фактической отрисовки атласов и отдельным скриншотом игровой сцены.
- Chromium-сценарий проверяет смешанный участок леса в видимой области кадра и требует хотя бы одну не перекрытую персонажами крону дуба и одну сосну.


## Stage 16 — opt-in biome ground detail preview
- Добавлен отдельный предпросмотр травы, малых растений, сухой растительности, камней и прибрежных деталей для трёх открытых биомов.
- Варианты выбираются детерминированно по координатам клетки; вода, дорожки и площадь поселения не перекрываются.
- Атласы загружаются только с `?biomeDetailPreview=1`; обычный рендерер и все игровые объекты остаются прежними.
- Пепельные растения распределяются редко по серой поверхности, а топи получают камыш на влажных клетках и камни у воды.
- Атласы собраны из отдельных обрезанных спрайтов с прозрачными полями; источники флоры и камней выровнены по отдельным клеткам 32×32.
- Генерация, коллизии, бой и формат сохранений не менялись.


## Stage 17 — opt-in dungeon texture preview
- Добавлен отдельный предпросмотр текстур полов и стен для пещеры, склепа и лавовых подземелий по URL-параметру `?dungeonAssetPreview=1`.
- Собран компактный lossless atlas 96×192 из отдельных 32×32 тайлов: три варианта пола и стен на каждую тему.
- Вариант выбирается по координатам клетки; RNG и состояние игры не используются.
- Обычный режим не загружает новый atlas; при ошибке загрузки остаётся прежняя процедурная отрисовка.
- Генерация комнат, коллизии, враги, декор, ловушки, бой и формат сохранений не менялись.
- Добавлены статические и Chromium проверки реальной отрисовки обеих групп тайлов во всех четырёх подземельях.
- Происхождение и лицензии исходных ассетов по отдельным файлам ещё требуют подтверждения; preview не считается release-cleared.


## Stage 18 — opt-in dungeon wall prop preview
- Добавлены подвесные знамёна с цветовыми вариантами для пещер, склепов и лавовых залов, а также стойки с оружием.
- Спрайты привязываются только к реально существующим верхним стеновым клеткам комнат; размещение детерминировано геометрией комнат и не использует игровой RNG.
- Атлас 256×32 собран из отдельных оригинальных crop-областей без масштабирования пикселей и с lossless WebP.
- Новый atlas загружается только с `?dungeonPropsPreview=1`; процедурный декор и стены остаются fallback.
- Генерация комнат, `tiles`, коллизии, перемещение, AI, бой, награды и сохранения не меняются.
- Добавлены статические проверки и Chromium smoke test для всех четырёх подземелий.
- Происхождение/лицензии исходных спрайтов не подтверждены по каждому файлу; preview остаётся opt-in до проверки авторства и атрибуции.


## Stage 19 — opt-in dungeon arcane room props preview
- Добавлен отдельный предпросмотр алхимических полок, флаконов, книг, гримуаров и свитков для пещеры, склепа и лавовых подземелий.
- 12 оригинальных пиксельных crop-областей из `Esoteric.png` собраны в lossless WebP atlas 128×96; исходные пиксели не масштабированы в файле.
- Полки привязываются к существующим стеновым клеткам и не пересекаются с выбранными Stage 18 знамёнами и стойками; напольные пропсы рисуются только в существующих комнатах.
- Размещение детерминировано геометрией комнат, без игрового RNG и без добавления сущностей.
- Atlas загружается только с `?dungeonArcanePreview=1`; текущая отрисовка остаётся fallback при ошибке.
- Генерация комнат, `tiles`, коллизии, движение, враги, ловушки, декор, бой, награды и сохранения не меняются.
- Добавлены статические тесты и Chromium smoke test реальной отрисовки полок и напольных пропсов во всех четырёх подземельях.
- Авторство/индивидуальные условия лицензирования исходного `Esoteric.png` не подтверждены; preview остаётся opt-in до проверки.


## Stage 20 — opt-in dungeon treasure and portal preview
- Added a lossless 256×96 WebP atlas with three dungeon portal themes and three chest states.
- Dungeon exits use the matching cave/crypt/lava portal sprite while retaining the existing animated portal effect and labels.
- Existing dungeon chests use closed, opened, or reinforced art; world chests and all chest/portal gameplay remain unchanged.
- The atlas is requested only with `?dungeonTreasurePreview=1`; the previous procedural renderers remain the fallback.
- Added static regression coverage and Chromium draw-call checks for all dungeon themes and chest states.
- Source asset author/license provenance still needs individual confirmation; this is a preview, not release clearance.


## Stage 21 — opt-in dungeon atmosphere preview
- Added a code-only Canvas atmosphere pass for cave, crypt and lava dungeon themes.
- Introduced subtle theme tinting, soft edge haze and a bounded set of deterministic ambient motes; lava motes receive a short ember trail.
- Enabled only with `?dungeonAtmospherePreview=1`; no new assets or network requests.
- Arena, class-trial and rift scenes keep their existing presentation. World rendering and game state are untouched.
- Added static regression tests and Chromium coverage for all four dungeons.


## Stage 22 — opt-in dynamic lighting preview
- Added deterministic flicker to existing torch and campfire light, plus colored local accents for portals, shrines, essence altars, waystones, glowing decor, fire effects and rare loot.
- Added warm pulsing light and sparse deterministic embers to existing volcanic-water tiles in the Ash world, and warm accents to lava-dungeon crystals.
- Reuses the existing Canvas light buffer; no extra image assets or permanent lighting canvas.
- Preview enabled only with `?dynamicLightingPreview=1`; maximum 20 colored sources per frame and six visible Ash lava-tile lights.
- Default rendering, gameplay entities, collision, world generation, combat, economy and save data remain unchanged.
- Added static regression coverage and Chromium verification for cave, crypt, lava dungeon and Ash-map lava lighting.


## Stage 23 — opt-in parallax and world atmosphere preview
- Added two deterministic distant silhouette layers with slower camera movement and biome-specific ridge palettes for the kingdom, swamp and Ash lands.
- Added a subtle foreground frame at the screen edges, swamp reeds / Ash rock silhouettes and a low atmospheric band.
- Extended existing large-object shadows with a soft radial penumbra, capped at 28 secondary passes per frame.
- Enabled only with `?parallaxAtmospherePreview=1`; no new assets, network requests, gameplay entities or random-number calls.
- Default rendering and existing directional shadows remain unchanged when the preview flag is absent.
- Added static regression tests and Chromium coverage for all three world biomes.


## Stage 24 — opt-in settlement detail preview
- Added biome-specific procedural paving detail to the existing village plaza/path tiles in the kingdom, swamp and Ash settlements.
- Added small facade accents to existing village houses and a decorative sign/trim for each existing market stall.
- Restyled the existing settlement torches as ornamental street lamps while reusing the same torch objects and light sources.
- Enabled only with `?settlementDetailPreview=1`; no images, network requests, new entities, collision changes or save fields.
- Added static regression coverage and Chromium smoke tests for all three villages.
