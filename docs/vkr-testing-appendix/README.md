# Приложение Ж. Тест-кейсы и результаты тестирования

## Содержит

| Материал | Расположение |
|---|---|
| Таблицы тест-кейсов | `docs/vkr-testing-appendix/test-cases.md` |
| Отчет о тестировании | `docs/vkr-testing-appendix/testing-report.md` |
| Результаты unit-тестов | `test-results/unit-results.txt` |
| Результаты функциональных тестов | `test-results/functional-results.txt` |
| Результаты E2E-тестов | `test-results/e2e-results.txt` |
| Единый результат Playwright | `test-results/playwright-results.txt` |
| HTML-отчет Playwright | `playwright-report/` |
| Скриншоты | `docs/vkr-testing-appendix/screenshots/` |

## Проверенная структура проекта

| Область | Расположение |
|---|---|
| Серверная часть | `apps/api/src` |
| Клиентская часть | `apps/web`, `apps/web/app`, `apps/web/src` |
| Модуль авторизации | `apps/api/src/lib/auth.ts`, `apps/api/src/middleware/auth.ts`, `apps/web/src/features/auth` |
| Маршруты управления проектами | `apps/api/src/routes/projects.ts` |
| Публичные маршруты | `apps/api/src/routes/public-projects.ts`, `apps/web/app/preview/[projectId]` |
| Маршруты отправки форм | `POST /api/public/projects/:projectId/feedback` |
| Визуальный редактор | `apps/web/src/widgets/page-editor` |
| Dashboard отправленных данных | `apps/web/src/pages/project-feedback` |
| Загрузка медиафайлов | `apps/web/src/shared/api/uploadthing/file-router.ts` |
| Prisma schema и миграции | `packages/database/prisma` |
| Unit-тесты | `apps/api/tests/unit.test.ts` |
| Playwright-тесты | `tests/functional`, `tests/e2e` |

## Команды повторной проверки

| Действие | Команда |
|---|---|
| Установка зависимостей | `pnpm install` |
| Запуск PostgreSQL через docker-compose | `pnpm db:up` |
| Создание отдельной тестовой БД | `pnpm db:test:create` |
| Генерация Prisma Client | `pnpm db:generate` |
| Применение миграций | `pnpm db:deploy` |
| Запуск API вручную | `pnpm --filter api dev` |
| Запуск web вручную | `pnpm --filter web dev` |
| Установка Chromium для Playwright | `pnpm exec playwright install chromium` |
| Unit-тесты | `pnpm test:unit > test-results/unit-results.txt 2>&1` |
| Функциональные тесты | `pnpm test:functional > test-results/functional-results.txt 2>&1` |
| E2E-тесты | `pnpm test:e2e > test-results/e2e-results.txt 2>&1` |
| Единый Playwright-прогон для HTML-отчета | `pnpm exec playwright test tests/functional tests/e2e > test-results/playwright-results.txt 2>&1` |
| Открыть HTML-отчет | `pnpm test:e2e:report` |

## Тестовые переменные окружения

Безопасные примеры созданы в файлах:

| Файл | Назначение |
|---|---|
| `.env.test.example` | Общий пример для тестовой среды |
| `apps/api/.env.test.example` | API и Better Auth |
| `apps/web/.env.test.example` | Web-приложение |
| `packages/database/.env.test.example` | Prisma/PostgreSQL |

Для изоляции тестов рекомендуется использовать отдельную базу `seecraft_test` и запускать команды с `DATABASE_URL="postgresql://postgres:postgres@localhost:5433/seecraft_test?schema=public"`. В текущем прогоне использовалась локальная база PostgreSQL на `localhost:5433`; боевые секреты и реальные пользовательские данные не использовались.

## Скриншоты

| Скриншот | Файл |
|---|---|
| Результат unit-тестов | `docs/vkr-testing-appendix/screenshots/unit-results.png` |
| Результат функциональных тестов | `docs/vkr-testing-appendix/screenshots/functional-results.png` |
| Результат E2E-тестов | `docs/vkr-testing-appendix/screenshots/e2e-results.png` |
| HTML-отчет Playwright | `docs/vkr-testing-appendix/screenshots/playwright-report.png` |
| Dashboard после отправки формы | `docs/vkr-testing-appendix/screenshots/dashboard-after-form-submit.png` |

## Итог

Проведены три вида тестирования: unit, функциональное и сквозное. Всего выполнено 46 тестов: 30 unit, 13 функциональных, 3 E2E. Все тесты пройдены успешно.
