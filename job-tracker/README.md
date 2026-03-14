# Vacancies Aggregator (JobFind)

Агрегатор IT-вакансий с автосбором (cron) и публичным сайтом “как hh”.
Проект состоит из двух частей:

- **Backend**: `job-tracker` — Node.js (Express) + Prisma + SQLite  
- **Frontend**: `job-site` — Next.js (App Router) + Tailwind CSS

Сейчас вакансии автоматически подтягиваются из бесплатных источников:
- **Remote OK**
- **Remotive** (публичный API, ссылка на оригинал сохраняется)

> ⚠️ Важно: обновление вакансий происходит **только пока запущен backend** (`npm run dev`).

---

## Структура проекта

Vacancies Aggregator/
job-tracker/ # backend: API + Prisma + SQLite + cron sync
job-site/ # frontend: Next.js сайт

yaml
Копировать код

---

## Требования

- Node.js 18+ (рекомендуется LTS)
- npm
- Windows/macOS/Linux

---

## Быстрый старт

### 1) Backend (job-tracker)

Открой терминал:

```bash
cd "C:\Users\User\Desktop\Vacancies Aggregator\job-tracker"
npm i
npx prisma migrate dev --name init
npm run dev
После запуска:

API: http://localhost:4000

Health-check: http://localhost:4000/health

Cron синхронизации запускается автоматически и добавляет вакансии в базу.
Расписание задаётся переменной CRON_SYNC.

Переменные окружения backend
Файл: job-tracker/.env

Пример:

env
Копировать код
PORT=4000
DATABASE_URL="file:./dev.db"

# Cron: каждые 30 минут
CRON_SYNC=*/30 * * * *

# Remotive API
REMOTIVE_BASE=https://remotive.com/api/remote-jobs
2) Frontend (job-site)
Открой второй терминал:

bash
Копировать код
cd "C:\Users\User\Desktop\Vacancies Aggregator\job-site"
npm i
npm run dev
Сайт:

http://localhost:3000

Переменные окружения frontend
Файл: job-site/.env.local

env
Копировать код
USE_MOCK=0
NEXT_PUBLIC_API_BASE=http://localhost:4000
USE_MOCK=1 — сайт будет показывать демо (mock) данные

USE_MOCK=0 — сайт берёт вакансии из backend (/public/vacancies)

Основные страницы
/ — главная

/vacancies — список вакансий с поиском и фильтрами

/vacancies/[id] — страница вакансии

/favorites — избранное (localStorage)

API (backend)
Публичные роуты:

GET /health — проверка сервера

GET /public/vacancies — список вакансий
Query params:

q — поиск по title/company

company — фильтр по компании

tag — фильтр по тегу

page, limit — пагинация

GET /public/vacancies/:id — деталка вакансии

Примечания
“Unknown @tailwind / @apply” в VS Code
Это предупреждение от редактора. На работу Tailwind в Next.js не влияет.
Можно поставить расширение Tailwind CSS IntelliSense.

Если порт 3000 занят
bash
Копировать код
netstat -ano | findstr :3000
taskkill /PID <PID> /F
Если Prisma Studio нужен
bash
Копировать код
cd job-tracker
npx prisma studio
Откроется на http://localhost:5555.

Лицензия
MIT (или укажи свою)

yaml
Копировать код

---

Если хочешь — я могу подогнать README под твой стиль (на русском/английском), добавить скриншоты, и раздел “Roadmap” (KZ вакансии, новые источники, деплой на Vercel/Render).
::contentReference[oaicite:0]{index=0}