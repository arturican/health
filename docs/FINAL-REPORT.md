# Итоговый отчёт по ветке Material 3

Исходный коммит f66ae52. Рабочая ветка codex/material-audit.
Node 24.22.0, npm 11.19.1, PostgreSQL 18.3 и WSL Ubuntu 24.04.
Настоящие записи, секреты и рабочая инфраструктура в проверках не использовались.
Все операции записи, импорта и удаления проходили в локальной тестовой PostgreSQL.

## Что изменилось

- Устранены предупреждения npm по дереву зависимостей. Обновлены Nodemailer
  10.1.1 → 10.1.4, Vitest и его адаптеры 4.1.11 → 4.1.12,
  typescript-eslint 8.71.2 → 8.74.0 и связанные транзитивные версии.
  Добавлений и удалений прямых зависимостей нет. Lighthouse запускался отдельно.
- Восемь экранов переведены на семантические роли Material 3. Обновлены
  навигация, карточки, формы, графики и подтверждения. Тема сохраняется
  в браузере и может следовать системной. Локальный Roboto теперь передаётся
  в WOFF2. Схема БД, контракт API и правила вычислений сохранены.
- Различаются загрузка графика веса и подтверждённое отсутствие измерений.
  Выявленное браузерным гейтом падение контраста при разблокировке кнопок
  исправлено в T294a. Это проверено прежними сценариями на реальных компонентах.
- CI проверяет API-сборку, npm runtime и полное дерево. Общие пороги покрытия
  повышены до 85% строк и 80% ветвлений, автоматизация доставки сохранена.

## Покрытие

| Метрика | f66ae52 | Срез T294 |
|---|---:|---:|
| Строки V8 | 97,45% | 97,05% |
| Ветвления V8 | 93,09% | 92,78% |
| Строки src/domain | 100% | 100% |
| Ветвления src/domain | 95,38% | 95,38% |

Добавлены один регрессионный тест Vitest, один сценарий темы в штатный E2E
(два профиля Chromium) и сценарий визуального захвата с axe и проверками ширин.
Снижение общего покрытия связано с новым кодом, часть которого проверяется в
Playwright и не попадает в отчёт Vitest. Результаты браузера и V8 учитываются отдельно.

## Команды

В WSL2 или Linux активируйте Node из .nvmrc. Для настройки окружения запустите
`npm run setup`. Затем в двух терминалах запустите `npm run local:api` и
`npm run local:ui`. Для тестов необходимы отдельная тестовая PostgreSQL
и Chromium. Полная инструкция в [README](../README.md) и [тестировании](TESTING.md).

```bash
VITEST_MAX_WORKERS=6 npm run check
npm run build:api
```

Для снимков обеих тем на изолированном локальном API используйте команды
из [раздела тестирования](TESTING.md#дизайн-и-аудит-зависимостей).
Снимки синтетического аккаунта хранятся отдельно от Git.

[Аудит](AUDIT-REPORT.md) · [Безопасность](SECURITY-REPORT.md) ·
[Дизайн](DESIGN-SYSTEM.md) · [Замеры](PERFORMANCE-REPORT.md) ·
[План](IMPLEMENTATION-PLAN.md)

## Результаты проверок

| Проверка | Статус | Итог |
|---|---|---|
| Документация, Markdown-ссылки, Mermaid, lint и TypeScript | PASSED | Mermaid проверен на синтаксис. |
| Unit, jsdom и API с PostgreSQL | PASSED | 1 728 тестов в 185 файлах. |
| Компоненты Chromium | PASSED | 92 теста. После правки настроек повторены 7 связанных сценариев. |
| Штатный Playwright | PASSED | 104 прогона в двух профилях с loopback в отдельном сетевом пространстве Linux. |
| Полный экспорт и импорт годовой копии | PASSED | 76 файлов и ровно 104 857 600 байт вложений. Оба профиля, точная сверка и отказ на превышении лимита. |
| Снимки, axe и адаптивность | PASSED | 8 экранов, 2 темы, 2 профиля. На каждом экране проверены 360, 390, 768, 1024, 1280, 1440, 1920 и 2560 px. |
| Frontend, API, архив, nginx и systemd units | PASSED | Сборки, упаковка, существующие инфраструктурные проверки и 95 тестов доставки. |
| npm audit и поиск маркеров секретов | PASSED | Ноль результатов npm; общий охват поиска описан в отчёте безопасности. |
| Лабораторные LCP и CLS | FAILED | В одинаковом профиле LCP 3,904 → 3,864 с, CLS 0,154 → 0,106. Цели 2,5 с и 0,1. |
| Lighthouse на экране входа | PASSED | Два запуска, Performance 77 → 81, Accessibility 100 → 100. |
| Полевые Web Vitals, INP, ручной скринридер, Safari/Firefox | NOT RUN | Проверки браузера выполнены на Chromium. |
| GitHub Actions, push и публикация | NOT RUN | Работа зафиксирована в локальной ветке. |

Первый прогон с 20 логическими CPU завершился таймаутом интеграционного
теста. С шестью процессами весь Vitest прошёл без увеличения таймаутов.
После правки контраста два E2E-прогона в сети WSL получали Chromium
ERR_NETWORK_CHANGED на loopback. Второй также потерял trace из-за
параллельного smoke в том же каталоге результатов. Итоговый E2E выполнен
с отдельным каталогом и сетевым интерфейсом loopback. Тестовые утверждения
и таймауты сохранены.

## Что дальше

- Снизить LCP и CLS в сводке. Сначала измерить рендер загрузки и критическую
  цепочку API-запросов под одинаковым профилем.
- Проверить вручную скринридер, Safari и Firefox, прежде чем заявлять
  полное соответствие WCAG 2.2 AA.
- Повторить CI на опубликованной ветке после согласования доставки.

## Скриншоты

Состояние до редизайна — 16 кадров в `/tmp/health-material-before`.
Итог — по 18 кадров в `/tmp/health-material-final-light` и
`/tmp/health-material-final-dark`. В каждом каталоге 16 полноразмерных
снимков и два обзорных. Сводка лежит в `/tmp/health-material-report`.
Отчёты Lighthouse и два кадра входа — в локальном каталоге
`/tmp/health-lighthouse.RF8ZsQ`. Снимки используют синтетический дневник.

## Файлы ветки

- M `.github/workflows/check.yml`
- M `README.md`
- M `TASKS.md`
- A `design/desktop/Roboto.woff2`
- M `docs/ARCHITECTURE.md`
- A `docs/AUDIT-REPORT.md`
- A `docs/DESIGN-SYSTEM.md`
- A `docs/FINAL-REPORT.md`
- A `docs/IMPLEMENTATION-PLAN.md`
- A `docs/PERFORMANCE-REPORT.md`
- M `docs/PROGRESS.md`
- M `docs/README.md`
- A `docs/SECURITY-REPORT.md`
- M `docs/TESTING.md`
- A `docs/tasks/T286.md`
- A `docs/tasks/T287.md`
- A `docs/tasks/T288.md`
- A `docs/tasks/T289.md`
- A `docs/tasks/T290.md`
- A `docs/tasks/T291.md`
- A `docs/tasks/T292.md`
- A `docs/tasks/T293.md`
- A `docs/tasks/T294.md`
- A `docs/tasks/T294a.md`
- A `docs/tasks/T295.md`
- M `package-lock.json`
- M `package.json`
- M `playwright.config.ts`
- M `src/App.browser.test.tsx`
- M `src/App.tsx`
- M `src/activity.css`
- M `src/chart.css`
- M `src/client/AuthBoundary.tsx`
- M `src/documents.css`
- M `src/lab-trends.css`
- M `src/macro-charts.css`
- M `src/main.tsx`
- M `src/nutrition.css`
- M `src/pages/SettingsPage.tsx`
- M `src/pages/TodayPage.test.tsx`
- M `src/pages/TodayPage.tsx`
- M `src/photos.css`
- M `src/profile.css`
- M `src/settings.css`
- M `src/shell.css`
- M `src/styles.css`
- A `src/theme.css`
- A `src/theme.ts`
- M `src/today.css`
- A `src/ui/LoadingState.tsx`
- M `src/ui/Navigation.tsx`
- M `src/ui/WeightChart.tsx`
- M `src/weight.css`
- M `tests/e2e/design-visual.spec.ts-snapshots/icon-brand-chromium.png`
- M `tests/e2e/design-visual.spec.ts-snapshots/icon-brand-mobile-chromium.png`
- A `tests/e2e/material-theme.spec.ts`
- M `tests/performance/cold-load.spec.ts`
- A `tests/performance/material-capture.config.ts`
- A `tests/performance/material-capture.spec.ts`
- M `tests/performance/playwright.config.ts`
- M `tests/performance/server.mjs`
- M `vite.config.ts`
