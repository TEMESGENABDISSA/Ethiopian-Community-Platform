# Production Readiness Checklist — Smunicent

> **Do not declare production-ready until every ⛔/🔧 item below is checked and the
> critical workflows in §7 have been verified against the deployed URL.**

## 1. Code & build

- [x] `npm run lint` — 0 errors, 0 warnings
- [x] `npm run build` — 203 routes, exit 0 (verified)
- [x] Playwright suite — 58 passed / 11 skipped locally (`npx playwright test`)
- [x] No secrets in repo (`git ls-files | grep env` empty; `.env.local` ignored)
- [x] `.env.example` documents all env vars with placeholders
- [x] Security headers configured (`next.config.ts`)
- [x] Vercel Analytics mounted in root layout
- [ ] All work committed and pushed to `main` on GitHub

## 2. Environment variables

- [ ] `NEXT_PUBLIC_SUPABASE_URL` set in Vercel (Production + Preview)
- [ ] `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` set in Vercel (publishable only — **never** service-role)
- [ ] `NEXT_PUBLIC_SITE_URL` = production domain in Vercel
- [ ] Same three vars present in `.env.local` for local dev (never committed)

## 3. Supabase production

- [ ] **Migrations 0001–0007 applied** (`supabase db push` or SQL Editor, in order) ⛔ BLOCKER
- [ ] Seed verified: `cities` ~40 rows, `culture_categories` 12 rows, event/business categories present
- [ ] Auth → URL Configuration: Site URL = production domain; Redirect URLs include `https://<domain>/**`
- [ ] Email confirmations enabled
- [ ] Storage buckets exist with correct public/private flags (8 buckets)
- [ ] Realtime publication includes `messages`, `notifications`, `posts`
- [ ] RLS spot-checks pass (anon cannot read `messages`, `audit_logs`, other users' private data)

## 4. First admin

- [ ] At least one `admin` role granted (SQL: `insert into user_roles (user_id, role) values ('<uid>','admin');`)
- [ ] Admin can log in at `/admin` and sees real dashboard stats

## 5. Vercel deployment

- [ ] GitHub repo connected; auto-deploy on `main` push configured
- [ ] Production deploy succeeded; preview deploy works
- [ ] Custom domain attached + HTTPS enforced
- [ ] Env vars scoped correctly (no secrets in client bundle — verify `/_next/static` chunks contain no `service_role`)

## 6. Post-deploy smoke (against live URL)

- [ ] `/`, `/am`, `/cities`, `/communities`, `/jobs`, `/events`, `/businesses`, `/promotions`, `/culture`, all legal pages → 200
- [ ] `/account`, `/messages`, `/admin` → redirect to `/login?next=…` when logged out
- [ ] `/en/about` → redirects to `/about`
- [ ] Mobile 375px: no horizontal overflow (Playwright `tests/mobile.spec.ts`)
- [ ] Amharic pages render Ethiopic text

## 7. Critical workflows — MUST pass on production before launch

- [ ] 1. Registration → email verify → login → `/account` profile
- [ ] 2. Profile edit + avatar upload
- [ ] 3. Community join/leave
- [ ] 4. Post create/edit/delete + comment + reaction
- [ ] 5. Employer: company → job publish → applicant review → hire record
- [ ] 6. Candidate: profile + resume upload → apply → track status
- [ ] 7. Event create → register → capacity/waitlist → cancel
- [ ] 8. Business register → (admin verify) → promotion live
- [ ] 9. Messaging: DM send/receive realtime + read status + image attach
- [ ] 10. Notifications: message/job/comment/event triggers fire
- [ ] 11. Admin: moderation queue resolve + audit log entry + role/scope grant
- [ ] 12. Culture: article publish + community submission approve/reject

Enable the Playwright stubs: `E2E_EMAIL=… E2E_PASSWORD=… E2E_ADMIN_EMAIL=… E2E_ADMIN_PASSWORD=… npx playwright test tests/workflows.spec.ts`

## 8. Monitoring & ops

- [ ] Vercel Analytics showing data
- [ ] Error tracking configured (Sentry recommended) or consciously deferred
- [ ] Uptime monitor on `/`
- [ ] Supabase backups enabled
- [ ] `docs/QUALITY_ASSURANCE_REPORT.md` remaining issues triaged (soft-404s, middleware coverage, search escaping, a11y audit)

## Known accepted limitations (revisit post-launch)

- Soft-404s return HTTP 200 under PPR (noindex mitigates SEO)
- Edge middleware guards only `/account`; other routes rely on server checks
- Amharic legal pages display English-authoritative notice
- Event *reminder* notifications need a scheduled job (not implemented)
- Promotions lack a staff pre-approval gate (advertisements have one)
