# Королевство Эльдория

Однофайловая браузерная Action RPG на Canvas 2D и чистом JavaScript.

## Запуск игры
1. Скачайте `index.html`.
2. Откройте в актуальном Chrome, Edge или Firefox.

Игра автономна и не требует сборщика. Для локальной разработки нужен Node.js 18+.

## Разработка
```bash
npm install
npm test
npm run index
npm run serve
```
Откройте http://127.0.0.1:4173/.

Для поиска кода и безопасных изменений:
```bash
npm run slice -- drawHumanoid
npm run patch -- index.html patches/change.patch
```

Для браузерного smoke test:
```bash
npx playwright install chromium
npm run test:browser
```

## Инструменты ChatGPT
- [AGENT.md](AGENT.md) — обязательный контекст и ограничения для ИИ.
- [ARCHITECTURE.md](ARCHITECTURE.md) — архитектурная карта и критические инварианты.
- [CODE_INDEX.md](CODE_INDEX.md) — автоматически генерируемый индекс функций/данных.
- [AI_WORKFLOW.md](AI_WORKFLOW.md) — роли ИИ, шаблон задачи и баг-репорт.
- [KNOWN_ISSUES.md](KNOWN_ISSUES.md) — ошибки и технический долг.
- [CHANGELOG.md](CHANGELOG.md) — история изменений.
- [TEST-REPORT.md](TEST-REPORT.md) — результаты проверок.

## Автоматические проверки
GitHub Actions запускает Node.js тесты и Chromium smoke test при push и pull request в main. Браузерный прогон прикладывает скриншот как workflow artifact.

## Статус сборки
Ветка main хранит текущую опубликованную игру в `index.html`. Локальные экспериментальные сборки Stage 14.3M/14.3N не считать релизом, пока не перенесены в репозиторий и не пройдены ручные проверки.

## Совместимость
Сохранения и игровой баланс — критичные области. Любые изменения их формата или поведения требуют отдельного согласования и регрессионных тестов.

### Отладка и отчёт об ошибке
- Открой Dev Console: `?debug=1` или клавиша `F2`.
- Быстрая проверка создания героя: `?debug=1&qa=creator`.
- Проверка DOM/Canvas предпросмотра: `?debug=1&qa=appearance`.
- Нажми **«Копировать отчёт»** и приложи текст к описанию ошибки. Отчёт не включает имя героя и данные сохранений.
