# CRM Приёмной комиссии — Backend

NestJS + Prisma + PostgreSQL.

Перед первым запуском поднимите PostgreSQL (из корня проекта: `docker compose up -d postgres`, порт **5433**).

## Быстрый старт

```bash
cd backend
cp .env.example .env
npm install
npx prisma generate
npm run db:setup
npm run start:dev
```

API: http://localhost:3000/api

## Подключение фронтенда

В `frontend/.env`:

```
VITE_USE_MOCK=false
VITE_API_URL=http://localhost:3000/api
```

## Скрипты

- `npm run db:setup` — миграция + seed
- `npm run start:dev` — dev-сервер
- `npm run prisma:seed` — повторный seed

## База данных

PostgreSQL. Строка подключения в `.env`:

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5433/crm_admissions"
```

После изменения схемы: `npm run prisma:migrate`. Повторное наполнение тестовыми данными: `npm run prisma:seed` (10 абитуриентов, 38 документов).
