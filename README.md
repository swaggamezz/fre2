# Fern Fashion Portfolio (Next.js + Vercel)

Portfolio/ZZP site for Fern Fashion / `@atelierfernfashion` with a full admin environment for non-technical content management.

## Stack
- Next.js 14 (App Router, TypeScript)
- TailwindCSS + shadcn-style UI components
- Prisma + PostgreSQL (Vercel Postgres/Neon compatible)
- Admin auth via pincode hash (`ADMIN_PIN_HASH`)
- Server-side inquiry flow (DB + mail)
- Storage adapter: Vercel Blob or S3-compatible
- Optional Google Calendar foundation behind feature-flag

## Core Features
- Dynamic public pages from database content/settings
- Portfolio with categories, filters, detail pages and multi-image gallery
- Services overview + service detail pages
- `maatwerk` detail with editable "Van visie naar vorm" steps
- `vermaak` detail with editable price list tables
- Contact aanvraag flow:
  - name, email, phone, service type, message, optional photo upload, optional preferred date
  - server-side validation + anti-spam (honeypot + rate limit + optional captcha)
  - inquiry stored in DB + email notification
- Admin sections:
  - overzicht
  - site content
  - diensten
  - prijslijsten
  - portfolio
  - aanvragen (inbox)
  - planning
- Mail instellingen zijn ook via admin te beheren (provider, from/to en SMTP credentials).
- Admin UX:
  - timeline editing via simple `jaar | titel | omschrijving` regels
  - maatwerk stappen via `titel | omschrijving` regels
  - portfolio slug auto-generation from title
  - portfolio category filter and quick-edit forms

## Local Development
1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy env file and configure values:
   ```bash
   cp .env.example .env
   ```
3. Run migrations:
   ```bash
   npx prisma migrate dev
   ```
4. Seed default content:
   ```bash
   npm run db:seed
   ```
5. Start dev server:
   ```bash
   npm run dev
   ```

## Generate Admin PIN Hash
Use bcrypt to generate `ADMIN_PIN_HASH`:

```bash
node -e "console.log(require('bcryptjs').hashSync('1234', 10))"
```

Set the output in `.env`:
- `ADMIN_PIN_HASH="<generated-hash>"`

## Vercel Deployment
1. Push repository to GitHub.
2. Import project in Vercel.
3. Configure env vars from `.env.example`.
4. Ensure `DATABASE_URL` points to Postgres.
5. After first deploy run migrations:
   ```bash
   npx prisma migrate deploy
   ```
6. Seed default content once:
   ```bash
   npm run db:seed
   ```
7. Deploy.

### Required env groups
- Database: `DATABASE_URL`
- Auth: `AUTH_SECRET`, `ADMIN_PIN_HASH`
- Mail: `MAIL_PROVIDER` + provider keys (`RESEND_API_KEY` or `SMTP_*`) (in admin overschrijfbaar)
- Storage: `STORAGE_PROVIDER` + (`BLOB_READ_WRITE_TOKEN` or `S3_*`)

## Google Calendar (Optional)
- Set `GOOGLE_CALENDAR_ENABLED=true`
- Configure `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REDIRECT_URI`, `GOOGLE_TOKEN_ENCRYPTION_KEY`
- Admin route for OAuth start: `/api/google/oauth/start`

If disabled, planning page shows a not-configured fallback.

## Notes
- No Instagram scraping/import flow is used.
- No CV download/upload logic is used.
- Local disk storage is not used as deployment storage (Vercel-compatible storage adapters only).
- If the database is empty, portfolio falls back to `content/portfolio.json`.

## Suggested Commit Messages
1. `feat(db): add Prisma schema for services, portfolio, inquiries, planning and settings`
2. `feat(admin): add pincode auth, protected admin IA and CRUD flows`
3. `feat(site): make public pages database-driven with portfolio categories and service details`
4. `feat(contact): add inquiry flow with upload, anti-spam, DB save and mail providers`
5. `feat(infra): add storage adapters, optional Google Calendar foundation and deployment docs`
