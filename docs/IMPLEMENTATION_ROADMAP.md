# Implementation Roadmap

## Phase 1 — Foundation (this phase)

- [x] Next.js 16 scaffold verified (TS strict, `@/*` alias, Tailwind 4)
- [x] Cache Components evaluated and kept
- [x] Core dependencies installed (see DEPENDENCIES.md)
- [x] shadcn/ui compatibility prepared (`components.json`, `cn()`, design tokens)
- [x] i18n config prepared (`src/lib/i18n`, `messages/en.json`, `messages/am.json`)
- [x] `.env.example` for future Supabase credentials
- [x] Docs created

## Phase 2 — Backend & Auth foundation

- [ ] Create Supabase project; fill `.env.local` (never commit)
- [ ] Install `@supabase/supabase-js` + `@supabase/ssr`
- [ ] `src/lib/supabase/{client,server,middleware}.ts`
- [ ] Wire `next-intl` middleware + `[locale]` route segment
- [ ] Auth pages (login/signup/logout/password reset) via Supabase Auth
- [ ] `profiles` table + DB types generation (`supabase gen types`)
- [ ] Ethiopic-capable font for Amharic

## Phase 3 — Database schema & RLS

Design migrations with RLS in the same commit:

- [ ] `profiles` (roles: user / moderator / admin)
- [ ] `communities`/`discussions`, `posts`, `comments`, `reactions`
- [ ] `jobs`, `job_applications`
- [ ] `events`, `event_registrations`
- [ ] `businesses`, `promotions`
- [ ] `messages`, `conversations`
- [ ] `notifications`

## Phase 4 — Core features (in order)

1. Home/landing (localized)
2. Discussions (create, list, detail, comments, reactions)
3. Jobs (post, browse, apply)
4. Events (create, browse, register)
5. Business directory & promotions
6. Culture & heritage content
7. Messaging (Realtime)
8. Notifications (Realtime + email)

## Phase 5 — Admin dashboard

- [ ] Role-gated `/admin` section
- [ ] Moderation queues (posts, reports, businesses)
- [ ] User management
- [ ] Analytics/overview

## Phase 6 — Polish & quality

- [ ] Install Vitest + Playwright; unit + E2E coverage
- [ ] OG images, SEO metadata per locale
- [ ] Performance pass (bundle, image, caching audit)
- [ ] Accessibility audit (WCAG AA)
- [ ] Third locale (`om` — Afaan Oromo) if prioritized
