# Deployment Guide — Smunicent

Production stack: **Vercel** (Next.js hosting) + **Supabase** (Postgres/Auth/Storage) + **GitHub** (`TEMESGENABDISSA/Ethiopian-Community-Platform`).

> Status legend: ✅ done in code · 🔧 requires your accounts/credentials · ⛔ blocked until migrations applied.

---

## 1. Verify the production build ✅

```bash
npm ci
npm run lint     # must be clean
npm run build    # must produce 203 routes, exit 0
```

Verified 2026-…: lint clean, build passes, all routes prerender for `en`/`am`.

## 2. Environment variables ✅ / 🔧

Code uses exactly three vars (all `NEXT_PUBLIC_`, browser-safe):

| Variable | Local (.env.local) | Production (Vercel) |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | project URL | same project URL |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | `sb_publishable_…` | same publishable key |
| `NEXT_PUBLIC_SITE_URL` | `http://localhost:3100` | `https://<your-domain>` |

- `.env.example` documents all three with placeholders — **never commit real values**.
- `.env.local` is gitignored; `git ls-files | grep env` returns nothing.
- **Never** use the Supabase `service_role` key — the app has no server-side admin client and must not gain one.

## 3. Production Supabase 🔧

Project: `https://fmbamawkklmlndxcjorf.supabase.co`

### 3a. Apply migrations ⛔ (BLOCKER — do first)

Migrations `supabase/migrations/0001_core.sql` → `0007_culture.sql` are **not yet applied**. Every data feature is dead until this runs.

Option A — Supabase CLI:
```bash
npm i -g supabase        # or: npx supabase
supabase login
supabase link --project-ref fmbamawkklmlndxcjorf
supabase db push
```

Option B — Dashboard: Supabase → SQL Editor → paste each file **in order** 0001→0007 → Run.

Verify: `select count(*) from cities;` should return ~40; `select slug from culture_categories;` should return 12.

### 3b. Auth configuration 🔧

Dashboard → Authentication → URL Configuration:
- **Site URL:** `https://<your-domain>`
- **Redirect URLs:** `https://<your-domain>/**`, `http://localhost:3000/**`, `http://localhost:3100/**`
- Enable **Confirm email** (registration requires verification).

The app's callback route is `/auth/callback` (PKCE `code` exchange) — already implemented.

### 3c. Storage 🔧

Buckets are created by migration `0005`/`0007`. Verify in Dashboard → Storage:
`avatars`, `business-media`, `post-media`, `resumes`, `verification-docs`, `housing-photos`, `message-media`, `culture-media` — public flags: avatars/business-media/post-media/culture-media = public; the rest private.

### 3d. Realtime 🔧

Migration `0005` adds `messages`, `notifications`, `posts` to the `supabase_realtime` publication. Verify: Database → Replication → publication `supabase_realtime` contains those tables.

## 4. RLS verification 🔧 (after migrations)

Run these as different roles (anon key in Postman/psql, or via the app):

```sql
-- anon: should return 0 rows for private tables
select * from messages limit 1;          -- expect permission denied / 0 rows
select * from candidate_profiles limit 1; -- public read policy: rows visible (visibility-gated cols only via view)
select * from audit_logs limit 1;         -- expect 0 rows (staff only)
select * from user_roles;                 -- expect own row only when authed
```

In-app checks: sign up two accounts → confirm A cannot read B's `/messages/[id]` thread; candidate profile `visibility=private` invisible to non-connected users; non-admin hitting `/admin/*` → redirect.

## 5. GitHub → Vercel 🔧

1. Commit + push all work to `main` (⚠️ currently ~80 uncommitted files — commit first).
2. vercel.com → Add New → Project → import `TEMESGENABDISSA/Ethiopian-Community-Platform`.
3. Framework preset: Next.js (auto-detected). Build: `npm run build`; Output: default.
4. Environment Variables → add the three `NEXT_PUBLIC_*` vars for **Production** (and Preview).
5. Deploy.

CLI alternative: `vercel login && vercel link && vercel env add … && vercel --prod`.

## 6. Post-deploy verification 🔧

Run against `https://<domain>`:

```bash
# routes
for p in / /am /cities /communities /jobs /events /businesses /promotions /culture /login /register; do
  curl -s -o /dev/null -w "%{http_code} /$p\n" "https://<domain>/$p"; done

# auth redirect
curl -s "https://<domain>/account" | grep -o "login?next=[^\"']*"

# Playwright against prod
PLAYWRIGHT_BASE_URL=https://<domain> npx playwright test tests/smoke.spec.ts tests/i18n.spec.ts
```

Then manually verify the 11 critical workflows (see `tests/workflows.spec.ts` — enable with `E2E_*` env vars) **before declaring production-ready**.

## 7. Monitoring & error reporting 🔧

- ✅ **Vercel Analytics** — `@vercel/analytics` installed and mounted in the root layout (auto-collects page views/Web Vitals once deployed).
- Enable **Vercel Speed Insights** in project dashboard (optional, free tier).
- **Error tracking (recommended):** Sentry — `npm i @sentry/nextjs`, run `npx @sentry/wizard@latest -i nextjs`, set `SENTRY_DSN`/`NEXT_PUBLIC_SENTRY_DSN` in Vercel. Alternative: Vercel Log Drains → your logging provider.
- **Uptime:** UptimeRobot/BetterStack free tier pinging `/` and `/api/health` (consider adding a health route).
- **Supabase:** Dashboard → Reports for DB/Auth/API metrics; set database disk/memory alerts.

## 8. Ops notes

- Migrations are forward-only files; never edit applied ones — add `0008_*`.
- `audit_logs` retains 24 months; `moderation_actions` is append-only.
- Backups: enable Supabase daily backups (Pro) or scheduled `pg_dump`.
- The `platform_settings` table (admin → Settings) is the intended place for runtime toggles (e.g., maintenance mode) — wire consumers as needed.
