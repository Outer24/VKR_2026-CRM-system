# CRM приёмной комиссии

Веб-приложение для учёта абитуриентов Университета «Синергия»: **React (Vite)** + **NestJS + Prisma + PostgreSQL**.

## Требования

- **Node.js** 20.19+, 22.12+ или 24+ (`node -v`)
- **Docker** и **Docker Compose** — для PostgreSQL (порт **5433** на хосте)

## Структура

```
backend/    — API, Prisma, NestJS
frontend/   — React-клиент
docker-compose.yml
```

## Быстрый запуск

Из корня проекта.

**1. База данных**

```bash
docker compose up -d postgres
```

**2. Backend**

```bash
cd backend
cp .env.example .env
npm install
npx prisma generate
npm run db:setup
npm run start:dev
```

API: http://localhost:3000/api

**3. Frontend** (отдельный терминал)

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

В `frontend/.env` для работы с API:

```env
VITE_USE_MOCK=false
VITE_API_URL=http://localhost:3000/api
```

Интерфейс: http://localhost:5173

> Прокси Vite (`vite.config.js`) по умолчанию смотрит на порт **3001** — для локального бэкенда на **3000** задайте `VITE_API_URL` как выше.

## Запуск через Docker Compose

```bash
cp backend/.env.example backend/.env
docker compose up --build
```

| Сервис | Адрес |
|--------|--------|
| Frontend | http://localhost:5173 |
| Backend | http://localhost:3001/api |
| PostgreSQL | localhost:5433 |

Первый раз — миграции и seed в контейнере:

```bash
docker compose exec backend npx prisma migrate deploy
docker compose exec backend npm run prisma:seed
```

## Демо-пользователи (после seed)

| Email | Пароль | Роль |
|-------|--------|------|
| manager@crm.local | demo123 | Менеджер |
| operator@crm.local | demo123 | Оператор |
| accountant@crm.local | demo123 | Бухгалтер |
| admin@crm.local | demo123 | Администратор |

## Частые проблемы

- **БД недоступна** — `docker compose ps`, проверьте `DATABASE_URL` и порт 5433.
- **Фронтенд не видит API** — `VITE_USE_MOCK=false`, корректный `VITE_API_URL`.
- **Версия Node** — нужна 20.19+ или 22.12+ (Prisma 7).