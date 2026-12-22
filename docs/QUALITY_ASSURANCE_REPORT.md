# Quality Assurance Report — Smunicent

**Date:** Phase 14 audit · **Build:** Next.js 16.5.3 (Turbopack, Cache Components + Partial Prefetching), React 19, Tailwind 4, next-intl 4, Supabase
**Environment:** Windows, production build served via `next start` on `http://localhost:3100`, Playwright 1.x + Chromium headless

---

## 1. Executive summary

| Area | Result |
|---|---|
| `npm run lint` | ✅ 0 errors, 0 warnings |
| `npm run build` | ✅ Pass — 203 routes generated |
| Route smoke test (curl) | ✅ 44/44 static routes 200; 17/17 protected routes stream auth redirect |
| Playwright suite | ✅ **58 passed, 11 skipped** (skips = DB-blocked workflows) |
| i18n parity EN/AM | ✅ 1,060 keys each, zero missing |
| Secrets in repo | ✅ None — only publishable key; `.env.local` gitignored |
| **Blocking issue** | ⛔ Supabase migrations `0001`–`0007` **not applied** — all DB-backed features unverifiable end-to-end |

---

## 2. Frontend audit

### Routes
All 63 page routes + `/auth/callback` enumerated from `src/app`. Every static route returns 200 in both locales; every dynamic detail route renders its not-found UI for invalid IDs.

### Navigation
Header (logo, desktop nav ≥md, locale switcher, auth-aware account link, messages/notifications icons when signed in, "Join Your City" CTA, mobile hamburger) and footer verified. **Bug found & fixed** — see §6.

### Mobile responsiveness
Playwright viewport 375×812: horizontal-overflow checks on `/`, `/cities`, `/communities`, `/culture`, `/jobs`, `/events`, `/login` — **all pass after fix**. Hamburger menu opens and exposes all nav links + locale switcher + auth CTA.

### Typography / design consistency
Sora + Noto Sans Ethiopic font stack; shared `Card`/`Badge`/`Button`/`Input` primitives used across all modules; admin uses the same design system with a consistent sidebar shell.

### English & Amharic
`lang` attribute correct per locale; `/am/*` renders Ethiopic glyphs (verified via regex over rendered text); `/en/*` 307-redirects to unprefixed; locale switcher preserves path + query; locale-aware `next` param on auth redirects verified.

### Loading & error states
- Suspense fallbacks on all data-driven admin/community pages.
- **Added:** `src/app/[locale]/error.tsx` (localized error boundary with retry) and `src/app/[locale]/not-found.tsx` (localized 404) — neither existed before this audit.
- Empty states implemented on every list page.

---

## 3. Backend audit

### API endpoints / server actions
8 action modules audited (`auth`, `community`, `jobs`, `marketplace`, `messages`, `moderation`, `culture`, `admin`). **Every exported action performs an auth check** (`currentUser()`/`requireUser()`/`requireAdmin()`/inline role check) before touching data. No client component calls `supabase.from()` directly — all writes go through server actions.

### Authentication
Middleware refreshes the Supabase session cookie on every request; `/account` gets an edge-level 307 → `/login?next=…`. All other protected routes enforce auth inside server components (verified: 17 protected routes all stream `NEXT_REDIRECT` to locale-aware login).

### Authorization & role escalation
- `user_roles`/`admin_roles` have **no client write policies** — writable only via `security definer` RPCs (`admin_set_user_role`, `admin_set_admin_scope`) that verify `has_role('admin')` and refuse self-modification.
- `/admin/*` gated by `requireAdmin()` (literal `admin` role); `/moderation` allows moderator+admin.
- Column-level grants protect `profiles` sensitive fields (`account_type`, `is_verified`, `deleted_at`).
- Signup trigger assigns `member` only.

### Database relationships & RLS
7 migrations (~2,000 lines SQL) reviewed: PKs/FKs, partial-unique constraints (one active membership, one application per job, one company owner), counter triggers, capacity trigger, tombstone deletion, append-only `moderation_actions`/`audit_logs`, `is_admin()`/`has_admin_scope()`/`is_conversation_member()` helper functions. Storage: 7 buckets with path-scoped policies (`{uid}/…` convention); private buckets (resumes, message-media, verification-docs, housing-photos) use signed URLs.

### File uploads
All six upload paths validated server-side: type allowlists + size caps — avatar 2MB, post media 25MB, resumes 10MB (PDF/Word), marketplace/culture images 8MB (JPEG/PNG/WebP/AVIF), message images 8MB.

### Messaging
Member-only RLS via `is_conversation_member`; body columns immutable (column-level grant — only `deleted_at`/`edited_at` writable); `last_read_at` self-update only; find-or-create DM RPC prevents duplicate conversations; notification triggers fire on message insert.

### Form validation
Zod + React Hook Form on all public forms; localized validation messages; server actions re-validate lengths/enums before insert.

---

## 4. Security audit

| Check | Result |
|---|---|
| Exposed credentials | ✅ Only `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (browser-safe by design). No service-role key anywhere in `src/`. |
| Secrets committed | ✅ `.env.local` matched by `.gitignore`; `.env.example` contains placeholders only |
| Unauthorized access | ✅ All protected routes redirect; server actions re-check auth independently of UI |
| Role escalation | ✅ No client-writable role tables; admin RPCs guard `has_role('admin')` + block self-grant |
| Private user info | ✅ `public_profiles` view exposes only safe fields; `candidate_profiles` visibility-gated; employer reads applicant profiles only for own jobs |
| Private messages | ✅ Member-only policies on `conversations`/`messages`; private `message-media` bucket with per-conversation path checks |
| File access | ✅ Uploads validate MIME+size; storage policies scope writes to owner folder; staff delete on culture-media |
| Admin protection | ✅ `requireAdmin` on layout + every action; destructive transitions require confirm; all privileged writes audited to `audit_logs` |
| Injection | ✅ Parameterized PostgREST queries throughout; search terms interpolated into `.or()` ilike strings — **note:** search input is not escaped for `%,()` chars (PostgREST filter-injection is low-risk but worth hardening) |

---

## 5. Automated tests (Playwright)

`playwright.config.ts` + 4 spec files under `tests/`:

- `smoke.spec.ts` — 24 public routes × 200, 17 protected routes × login redirect, not-found UI
- `auth-forms.spec.ts` — login/register/forgot render, Zod validation surfaces, `?next=` preservation
- `i18n.spec.ts` — `lang` attrs, Amharic glyph rendering, `/en`→unprefixed redirect, locale-preserving auth redirect
- `mobile.spec.ts` — 375px overflow checks ×7 routes, hamburger menu, mobile auth form
- `workflows.spec.ts` — the 11 required critical workflows as **skipped stubs** with env-gated enablement (`E2E_EMAIL`/`E2E_PASSWORD`/`E2E_ADMIN_*`)

**Result: 58 passed, 11 skipped, 0 failed.**

The 11 skipped workflows (registration, login, profile edit, community join, post creation, job publishing, applications, event registration, promotion, messaging, admin moderation) **cannot run until migrations are applied** — they are written as executable stubs ready to enable.

---

## 6. Confirmed problems — fixed

1. **Mobile horizontal overflow (166px) on every page** — Root cause: Tailwind v4 emits `.hidden` *before* `.inline-flex` in the utilities layer, so `hidden sm:inline-flex` on `buttonVariants` links (which include `inline-flex` in their base) resolved to `display:inline-flex` at all widths — sign-in, join-city, messages and notification icons rendered off-screen right. **Fixed** by switching to `max-sm:hidden`/`max-md:hidden` (media-query rules that correctly win at small widths) in `SiteHeader.tsx`. Verified: overflow 166px → 0px, all mobile tests pass.
2. **Lint error** — `PostgrestFilterBuilder<any,…>` in `lib/admin/queries.ts` replaced with a derived real type; lint now fully clean.
3. **Missing error/404 boundaries** — added localized `error.tsx` + `not-found.tsx` with new `errors.*` i18n keys (EN+AM).

## 7. Remaining issues (not fixed — need decisions/resources)

1. **⛔ BLOCKER: Migrations `0001`–`0007` unapplied.** Every DB-backed feature returns empty states; no end-to-end workflow has been executed. Requires `supabase login` + `db push`, or pasting migrations into the SQL Editor. **Until then, treat all data features as unverified.**
2. **Soft-404s:** under Cache Components PPR, `notFound()` renders the not-found UI + `noindex` but the HTTP status stays 200 (shell flushes before the dynamic hole resolves). SEO impact is mitigated by `noindex`; a hard-404 would require restructuring dynamic routes.
3. ~~Middleware edge protection covers only `/account`.~~ **FIXED (post-audit):** middleware now guards all protected routes (`/messages`, `/notifications`, `/moderation`, `/admin`, `/candidate`, `/employer`, `/business/mine`, `/jobs/new|applications|saved`, `/businesses/new`, `/promotions/new`, `/culture/submit`, and `*/edit` routes) with locale-aware 307 redirects — verified via curl on all 17 paths.
4. ~~Search-input escaping~~ **FIXED (post-audit):** `sanitizeSearch()` (`src/lib/search.ts`) strips PostgREST structural chars (`,`, `(`, `)`) and caps length; applied to all `.or()` ilike filters in community, marketplace, jobs, culture, admin, and message-user search.
5. **No custom `loading.tsx`** on public routes (Suspense fallbacks exist on admin/community; instant-nav pages show no skeleton).
6. **Amharic copy is machine-assisted** — fluent but should get native-speaker review before launch, especially legal pages (which intentionally remain English-authoritative).
7. **No visual regression / accessibility audit** — axe-core or similar not yet run; manual screen-reader check recommended.
8. **Realtime paths untested** (messages, notifications) — requires live DB.

## 8. Verification commands

```bash
npm run lint          # eslint — clean
npm run build         # next build — 203 routes
npm run start -- -p 3100   # production server
npx playwright test   # 58 pass / 11 skipped (needs port 3100)
```

Workflow tests unlock with: `E2E_EMAIL=… E2E_PASSWORD=… E2E_ADMIN_EMAIL=… E2E_ADMIN_PASSWORD=… npx playwright test` after migrations are applied and test accounts seeded.
