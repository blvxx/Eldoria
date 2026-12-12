# Известные проблемы

| ID | Проблема | Статус | Проверка |
|---|---|---|---|
| UI-001 | Выбор расы ранее не работал, список был пуст | В локальной Stage 14.3M добавлены обработчики и fallback preview; ждёт ручной проверки | Выбрать несколько рас, проверить active-состояние, preview и старт |
| UI-002 | Canvas предпросмотра был пуст | В локальной Stage 14.3M добавлен fallback preview; ждёт ручной проверки | Проверить вид героя и смену палитры |
| QA-001 | Chromium headless ранее не запускался в окружении из-за GPU/DBus | Закрыта: GitHub Actions запускает Chromium smoke test; последние push/PR проверки Stage 15 прошли | Повторная проверка в CI при следующих UI-изменениях |
| GAME-001 | Часть новых классов наследует механику старых архетипов | Технический долг | Аудит всех class-specific combat веток |
| GIT-001 | Основной index.html отличается от локальной Stage 14.3M | Ожидает ручной проверки Stage 14.3M и отдельной публикации | Сверить diff, прогнать браузерные сценарии, затем публиковать |
| DEV-001 | Индексатор не строит полный граф зависимостей | Известное ограничение | Позже добавить AST-парсер/граф после оценки |
| DEV-002 | SEARCH/REPLACE patcher не понимает семантику JS и строки с маркерами | Использовать небольшие точные патчи; сложные правки делать вручную | Проверять diff и тесты перед commit |\n| ASSET-002 | Источник и лицензии индивидуальных тайлов Stage 17 не подтверждены по каждому файлу | Требует проверки до публичного/коммерческого релиза | Сверить авторов, исходные страницы и условия атрибуции для всех использованных PNG |
| ASSET-003 | Авторство и индивидуальная лицензия спрайтов Stage 18 (Dungeon_Props.png) не подтверждены | Требует проверки до публичного/коммерческого релиза | Установить источник, автора и условия использования/атрибуции |
| ASSET-004 | Авторство и индивидуальная лицензия Stage 19 (`Esoteric.png`) не подтверждены | Требует проверки до публичного/коммерческого релиза | Установить источник, автора и условия использования/атрибуции |


- [x] Добавлен regression test для реального клика по каждой расе в Chromium; предыдущие smoke tests не проверяли взаимодействие с экраном создания.
| ASSET-005 | Авторство и индивидуальная лицензия Stage 20 (`Dungeon_Tiles.png`, `Furniture.png`) не подтверждены | Требует проверки до публичного/коммерческого релиза | Установить источник, автора и условия использования/атрибуции для обоих файлов |
| VIS-021 | Stage 21 procedural dungeon atmosphere has not yet received owner-side visual review | Preview remains opt-in pending manual review of contrast, readability and frame cost in all four dungeons | Compare default/preview in cave, crypt, Dragon Lair and Ashen Vault; confirm HUD and combat readability |
| VIS-022 | Stage 22 dynamic lighting has not yet received owner-side visual review | Preview remains opt-in pending contrast, performance and readability review | Compare default/preview at night, in all dungeon themes and near Ash lava tiles; verify player/HUD readability |
| VIS-023 | Stage 23 parallax / foreground framing has not yet received owner-side visual review | Preview remains opt-in pending checks for readability, edge obstruction and frame cost in main, swamp and Ash | Compare default and preview modes in all three open-world biomes; ensure edges do not obscure combat or HUD |
| VIS-024 | Stage 24 settlement detail preview has not yet received owner-side visual review | Preview remains opt-in pending checks for paving contrast, facade overlap and lamp readability in all three villages | Compare default and preview modes in Вереск, Тихая Заводь and Пепельный дозор; inspect merchants, doorways, NPC readability and FPS |
| VIS-026 | Pixel Crawler NPC preview has not yet received owner-side visual review | Opt-in only; do not enable by default until the main, swamp and ash screenshots are reviewed for scale, facing, contrast and overlap | Review Stage 26 browser screenshots and check labels/services remain readable |

| VIS-027 | Stage 27 Adventurer character preview has not yet received owner-side visual review | Opt-in only; do not enable by default until the player scale, ground anchor, directional poses and attack timing are reviewed; race and equipment overlays are not included in this source pack | Review `?characterSpritePreview=1` in the browser, compare against the original hero, and verify all current appearance/equipment paths remain unchanged |

| VIS-028 | Stage 28 modular appearance uses procedural Canvas layers; independent animated image atlases for each body/gear part are not yet supplied | Usable cosmetic preview is implemented; separate image-layer packs remain future art work and the Stage 27 fixed outfit remains preview-only | Review all 12 races and each armor/helmet/cape/shield/accessory choice in creator and live game; verify old v4 save round-trip and compare default/opt-in sprite mode |
