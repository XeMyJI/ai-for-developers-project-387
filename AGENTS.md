# Календарь звонков

## Команды

- `mise run dev` — API на http://localhost:3000 и интерфейс на http://localhost:5173
- `mise run test` — контрактные тесты и сквозной браузерный сценарий
- `mise run lint` — oxlint и проверка форматирования oxfmt
- `mise run check` — все проверки, включая повторную генерацию и сверку OpenAPI и SDK. GitHub Actions на каждый push вызывает эту же команду
- `mise run setup` — поставить git-хуки hk
- `/oc` или `/opencode` в комментарии issue или pull request — вызов агента Cursor в GitHub Actions
- на один pull request допускается не больше трёх попыток агента, включая Re-run; следующая завершается `limit_exhausted` до вызова модели
- отказ агента в PR помечается `timeout`, `infra` или `agent_failed`: тайм-аут, сбой подготовки или отсутствие ключа, ошибка самого агента
- каждый pull request из этого репозитория получает авторевью воркфлоу `.github/workflows/review.yml` по критериям `REVIEW.md`
- описание pull request заполняют по `.github/pull_request_template.md`: связи, проверки, риск и откат
- воркфлоу `.github/workflows/audit.yml` раз в сутки проверяет живое приложение и передаёт отчёт агенту
- новое обращение доверенного автора без меток `ready-for-agent` и `ready-for-human` разбирает воркфлоу `.github/workflows/triage.yml`

Перед завершением изменений `mise run check` должен завершаться без ошибок.

## Устройство

- `spec/` — контракт TypeSpec. Сборка пишет `openapi/openapi.yaml`
- `server/` — API на Hono. Данные живут в памяти процесса
- `web/` — Vite, React и TypeScript. `web/src/client` генерируется командой `npm run generate`, этот каталог руками не правят
- `.github/workflows/hexlet-check.yml` не менять и не переименовывать
- `.agents/skills/` — скиллы первого проекта, их читает агент на раннере
- `docs/agents/` — настройки GitHub Issues, меток триажа и доменных документов
- `scripts/run-cursor-agent.mjs` запускает локального агента Cursor SDK в каталоге репозитория
- `REVIEW.md` — критерии ревью календаря для авторевью и человека
- `.github/pull_request_template.md` — шаблон описания pull request
- `scripts/run-cursor-review.mjs` запускает независимое ревью pull request
- `scripts/collect-audit-report.mjs` собирает отчёт аудита, `scripts/run-cursor-audit.mjs` передаёт его агенту
- `scripts/run-cursor-triage.mjs` запускает автотриаж нового issue

## Коммиты

Сообщения в формате [Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/): `type(scope): subject`.

Типы: `feat`, `fix`, `docs`, `style`, `refactor`, `test`, `chore`, `ci`. Проверку делает commitlint в хуке `commit-msg`. Правило линтера не отключают, чтобы провести изменение: исключение узкое, с причиной и решением человека.

Коммит, который делает тикет, называет номер в теле: `Fixes #<номер>`, если тикет этим коммитом закрыт, и `Refs #<номер>`, если закрыта только часть. Связь уже опубликованного коммита записывают комментарием в тикете.

## Agent skills

### Issue tracker

Задачи живут в GitHub Issues репозитория XeMyJI/ai-for-developers-project-387. Исходная спецификация и решения первого проекта — в [XeMyJI/ai-for-developers-project-386](https://github.com/XeMyJI/ai-for-developers-project-386): спецификация [Гость записывается на свободный слот](https://github.com/XeMyJI/ai-for-developers-project-386/issues/16), карта решений [Запись гостя на слот у Tota](https://github.com/XeMyJI/ai-for-developers-project-386/issues/15), решения [#11](https://github.com/XeMyJI/ai-for-developers-project-386/issues/11)–[#14](https://github.com/XeMyJI/ai-for-developers-project-386/issues/14). See `docs/agents/issue-tracker.md`.

### Triage labels

Пять меток по умолчанию: `needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`. See `docs/agents/triage-labels.md`.

### Domain docs

Один контекст (single-context): `GLOSSARY.md` и `docs/adr/` в корне репозитория. See `docs/agents/domain.md`.
