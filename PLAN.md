# Venio — план розробки

Venio — адаптивний (mobile-first) веб-сервіс для персоналізованих онлайн-запрошень і планування святкових подій (весілля, дні народження, ювілеї, вечірки) з перспективою розвитку в SaaS для організаторів і пар.

**Стек:** Next.js (App Router) + TypeScript · PostgreSQL + Prisma ORM · Tailwind CSS + shadcn/ui + Lucide · TanStack Table · Resend · Auth.js (NextAuth v5: email magic link + Google)

**Правила роботи:**
- Після кожного етапу: оновити цей файл → підсумок + інструкція перевірки → текст коміту (Conventional Commits) → чекати підтвердження.
- `git commit` / `git push` виконує лише власник репозиторію.
- Наступний етап починається лише після явного дозволу.

---

## Ключові архітектурні рішення

- **Активна подія в дашборді:** маршрути без `eventId` у URL (`/dashboard/guests`, `/dashboard/templates`), активна подія зберігається в cookie `venio_event` і перемикається через Event Switcher. Кожна серверна дія перевіряє членство користувача в події (`EventMember`).
- **Права доступу:** `OWNER` і `CO_HOST` мають повні права керування подією; роль `VIEWER` зарезервована на майбутнє.
- **Інвайти співорганізаторів:** у БД зберігається лише SHA-256 хеш токена; посилання `/join/[token]` діє 7 днів і приймається лише користувачем із тим самим email.
- **Статус запрошення** не зберігається окремим полем, а обчислюється: немає групи → «Не створено»; є група → «Створено»; `viewedAt` → «Переглянуто»; `respondedAt` → «Відповідь отримано».
- **Шаблони:** у MVP — один шаблон `classic`, конфіг (тексти, секції, питання) лежить у коді (`src/templates/classic/config.ts`). `Event.templateKey` + `Event.templateConfig Json?` дозволяють пізніше додати редактор та нові шаблони без міграції даних.
- **Відповіді RSVP:** актуальний стан зберігається на `Guest` (для таблиці), кожне надсилання форми додатково логуються в `RsvpResponse` (історія, джерело GUEST/ADMIN, відповіді на кастомні питання).
- **Масштабування:** моделі `Vendor` і `BudgetItem` описані в схемі як закоментований блок і прив'язуються до `Event` з `onDelete: Cascade`.

## Структура проєкту

```
venio/
├─ PLAN.md
├─ .env.example
├─ prisma/
│  ├─ schema.prisma
│  ├─ migrations/
│  └─ seed.ts
├─ public/
└─ src/
   ├─ app/
   │  ├─ (marketing)/            # лендінг "/"
   │  │  ├─ layout.tsx
   │  │  └─ page.tsx
   │  ├─ (auth)/
   │  │  ├─ login/page.tsx
   │  │  └─ verify-request/page.tsx
   │  ├─ dashboard/
   │  │  ├─ layout.tsx           # сайдбар (desktop) + Sheet/drawer (mobile)
   │  │  ├─ page.tsx             # огляд події / статистика RSVP
   │  │  ├─ events/new/page.tsx
   │  │  ├─ guests/page.tsx
   │  │  ├─ templates/page.tsx
   │  │  └─ settings/page.tsx    # деталі події + співорганізатори
   │  ├─ invite/[slug]/page.tsx  # публічне запрошення + RSVP
   │  ├─ join/[token]/page.tsx   # прийняття інвайту співорганізатора
   │  ├─ api/auth/[...nextauth]/route.ts
   │  ├─ layout.tsx
   │  └─ globals.css
   ├─ components/
   │  ├─ ui/                     # shadcn/ui
   │  ├─ layout/                 # Sidebar, MobileNav, EventSwitcher, UserMenu
   │  ├─ landing/
   │  ├─ events/
   │  ├─ guests/                 # GuestsTable, EditableCell, GuestCard, Toolbar
   │  └─ invite/                 # Greeting, EventDetails, RsvpForm
   ├─ emails/                    # HTML-шаблони листів (вхід, інвайт, RSVP-сповіщення)
   ├─ templates/
   │  ├─ registry.ts
   │  └─ classic/ (config.ts, ClassicTemplate.tsx)
   ├─ lib/
   │  ├─ db.ts                   # Prisma client singleton
   │  ├─ auth.ts                 # Auth.js config
   │  ├─ email.ts                # Resend client
   │  ├─ greeting.ts             # формування звертань (+ unit-тести)
   │  ├─ slug.ts / tokens.ts
   │  ├─ permissions.ts          # requireEventMember()
   │  ├─ active-event.ts         # cookie активної події
   │  └─ validations/            # Zod-схеми
   ├─ server/
   │  ├─ actions/                # events, members, guests, invitations, rsvp
   │  └─ queries/
   └─ proxy.ts                   # захист /dashboard (Next.js 16: колишній middleware)
```

---

## Крок 1 — Архітектура, БД, план
- [x] Створити `PLAN.md` з поетапним планом і чек-листами
- [x] Запропонувати структуру папок проєкту
- [x] Запропонувати повну схему `schema.prisma` (з урахуванням Vendor / BudgetItem)
- [x] Отримати підтвердження архітектури та схеми (БД: Neon)

## Крок 2 — Ініціалізація та Auth
- [x] Оновити Node.js до LTS (v26) — вимога Prisma 7 / shadcn CLI
- [x] Ініціалізувати Next.js 16 (App Router, TypeScript, Tailwind 4, ESLint, `src/`, Cache Components) у `D:\venio`, зберігши `PLAN.md`
- [x] Налаштувати `.gitignore` (node_modules, .next, .env*, крім `.env.example`)
- [x] `git init`, гілка `main`, `git remote add origin https://github.com/hhelgii/venio.git` (без комітів)
- [x] Встановити й налаштувати shadcn/ui (radix, nova), Lucide, шрифти з кирилицею (Inter + Cormorant Garamond), брендова тема
- [x] `.env.example` (Neon: pooled `DATABASE_URL` + direct `DIRECT_URL`), локальний `.env` зі згенерованим `AUTH_SECRET`
- [x] Підключити базу Neon (`DATABASE_URL` / `DIRECT_URL` у `.env`), застосувати міграцію `init`, перевірити відсутність drift
- [x] `prisma/schema.prisma`, `prisma.config.ts` (Prisma 7), початкова міграція `init` (згенерована офлайн), Prisma client singleton з `@prisma/adapter-pg`
- [x] Auth.js v5 + Prisma Adapter (database-сесії): email magic link через Resend (dev-fallback у консоль) і Google (вмикається за наявності ключів)
- [x] Сторінки `/login`, `/verify-request`, захист `/dashboard/*`: `src/proxy.ts` (оптимістична перевірка cookie) + `requireUser()` у layout
- [x] Базовий адаптивний layout дашборду: сайдбар на desktop, drawer на mobile, меню користувача
- [x] Перевірка: `npm run lint`, `npm run build`, редирект `/dashboard` → `/login` без сесії
- [x] Перевірка входу/виходу на реальній БД (magic link → сесія → дашборд → вихід); `/api/auth/session` віддає лише безпечні поля
- [x] Оновити `PLAN.md`, підсумок, текст коміту

## Крок 3 — Подія та інвайт співорганізатора
- [x] Форма створення події (назва, тип, опис, часовий пояс, початок/завершення, дедлайн RSVP, локація, адреса, посилання на мапу) з Zod-валідацією; значення зберігаються при помилках
- [x] Дати вводяться в часовому поясі події та зберігаються в UTC (`@date-fns/tz`)
- [x] Автоматичне створення `EventMember` з роллю `OWNER`
- [x] Event Switcher у шапці + cookie активної події (`venio_event`) з перевіркою членства; онбординг, якщо подій немає
- [x] Огляд події на `/dashboard`: деталі, лічильники відповідей гостей
- [x] Сторінка налаштувань події: редагування деталей
- [x] `requireEventMember()` — перевірка прав у всіх серверних діях
- [x] Надсилання інвайту співорганізатору: `EventInvite` (SHA-256 хеш токена, 7 днів) + лист через Resend (HTML-шаблон)
- [x] Повторне запрошення на той самий email оновлює існуючий інвайт (старе посилання стає недійсним)
- [x] Сторінка `/join/[token]`: перевірка токена, терміну дії та email; прийняття лише кнопкою (POST), не на GET → `EventMember (CO_HOST)`
- [x] Список учасників і активних інвайтів: повторне надсилання, скасування, видалення співорганізатора / вихід з події (з підтвердженням)
- [x] Cache Components: `connection()` у `getSession()`, `loading.tsx` для кожного сегмента дашборду — без попереджень instant navigation
- [x] Перевірка: E2E-сценарій (Playwright, 22 перевірки) — два акаунти керують однією подією, валідація, скасування/невідповідність email, перемикач подій, відсутність горизонтального переповнення на 360px
- [x] Оновити `PLAN.md`, підсумок, текст коміту

## Крок 4 — Таблиця гостей і генератор посилань
- [ ] `lib/greeting.ts`: звертання для 1 / 2 / 3+ гостей (Дорогий/Дорога/Дорогі), fallback на `firstName`; unit-тести (Vitest)
- [ ] Серверні дії CRUD гостей (додати, видалити, масово видалити, оновити поле)
- [ ] TanStack Table: inline-редагування клітинок (текст, select статусу, перемикачі готелю/трансферу, коментар) з оптимістичним оновленням
- [ ] Чекбокси вибору рядків, пошук і фільтр за статусом
- [ ] «Створити запрошення»: `InvitationGroup` з унікальним `slug` для вибраних гостей (з перевіркою, що гості ще не в іншій групі або підтвердженням перенесення)
- [ ] Колонки: статус запрошення (Не створено / Створено / Переглянуто / Відповідь отримано), кнопка копіювання посилання, розформування групи
- [ ] Адаптивність: desktop — горизонтальний скрол зі sticky-колонкою імені; mobile (<768px) — картки з inline-редагуванням
- [ ] Лічильники: всього гостей / підтвердили / відмовились / очікують / потребують готелю / трансферу
- [ ] Оновити `PLAN.md`, підсумок, текст коміту

## Крок 5 — Запрошення, RSVP, сповіщення, лендінг
- [ ] Реєстр шаблонів і шаблон `classic` (конфіг у коді, підтримка `templateConfig`-оверрайдів)
- [ ] Сторінка `/dashboard/templates`: превʼю шаблону та вибір для події
- [ ] `/invite/[slug]`: mobile-first, адаптивна типографіка, коректна робота в in-app браузерах (Telegram/Viber/Instagram), OG-метатеги
- [ ] Фіксація `viewedAt` (перший перегляд), `lastViewedAt`, `viewCount`
- [ ] Персоналізоване привітання та деталі події (дата, локація, посилання на мапу, додати в календар)
- [ ] Форма RSVP: присутність для кожного гостя окремо, готель, трансфер, коментар; великі touch-friendly елементи
- [ ] Збереження відповіді (транзакція: оновлення `Guest`, `InvitationGroup.respondedAt`, запис `RsvpResponse`), можливість змінити відповідь
- [ ] Email-сповіщення всім адміністраторам події через Resend з деталями відповіді
- [ ] Захист: rate limiting / honeypot для форми RSVP
- [ ] Лендінг `/`: hero, можливості, як це працює, переваги, CTA на реєстрацію; адаптивний
- [ ] Фінальна перевірка адаптивності (360px / планшет / desktop), `lint`, `build`
- [ ] Оновити `PLAN.md`, підсумок, текст коміту

---

## Майбутні етапи (після MVP)

### Редактор шаблонів
- [ ] Модель `Template` (системні + користувацькі шаблони), галерея шаблонів
- [ ] Візуальний редактор: тексти, кольори, шрифти, фото, порядок секцій → `Event.templateConfig`
- [ ] Конструктор кастомних питань RSVP (текст, вибір, меню/алергії)
- [ ] Багатомовні запрошення

### Підрядники (Vendors)
- [ ] Модель `Vendor` (назва, категорія, контакти, статус, нотатки)
- [ ] Сторінка `/dashboard/vendors`: таблиця, фільтри за категорією та статусом

### Бюджет (Budget)
- [ ] Модель `BudgetItem` (категорія, план/факт, сплачено, дедлайн, зв'язок із Vendor)
- [ ] Сторінка `/dashboard/budget`: підсумки план/факт, прогрес оплат

### SaaS
- [ ] Тарифи та оплата, ліміти за тарифом
- [ ] Ролі `VIEWER`, журнал дій
- [ ] Імпорт/експорт гостей (CSV/XLSX), розсилки через Telegram/Viber
- [ ] Розсадка гостей, таймлайн дня події, чек-листи підготовки
