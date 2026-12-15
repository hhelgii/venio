# Venio

Персоналізовані онлайн-запрошення та планування святкових подій.

**Стек:** Next.js 16 (App Router, Cache Components) · TypeScript · PostgreSQL (Neon) + Prisma 7 · Auth.js v5 · Tailwind CSS 4 + shadcn/ui · Resend

План розробки: [PLAN.md](PLAN.md)

## Локальний запуск

Потрібен Node.js ≥ 22.

```bash
npm install
cp .env.example .env      # заповнити DATABASE_URL, DIRECT_URL, AUTH_SECRET
npx auth secret           # згенерує AUTH_SECRET у .env.local (або вставте вручну в .env)
npm run db:migrate        # застосувати міграції до бази Neon
npm run dev
```

Відкрийте http://localhost:3000.

Вхід — за email і паролем (`/register`, `/login`). Без `RESEND_API_KEY` листи (відновлення пароля, інвайти, RSVP-сповіщення) не надсилаються, а виводяться в консоль dev-сервера. Для старого облікового запису без пароля скористайтеся «Забули пароль?».

## Скрипти

| Команда | Опис |
| --- | --- |
| `npm run dev` | dev-сервер |
| `npm run build` | продакшн-збірка |
| `npm run lint` / `npm run typecheck` | ESLint / TypeScript |
| `npm test` | unit-тести (Vitest) |
| `npm run db:migrate` | створити й застосувати міграцію (dev) |
| `npm run db:deploy` | застосувати міграції (prod) |
| `npm run db:studio` | Prisma Studio |
