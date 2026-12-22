# Architecture

Ethiopian Community Platform — connects Ethiopian communities in Ethiopia and abroad through discussions, jobs, events, a business directory, culture content, messaging, notifications, and an admin dashboard.

## Stack

| Layer | Choice |
|---|---|
| Framework | Next.js 16.5.3 (App Router, Turbopack) |
| UI | React 19.3.1, TypeScript strict |
| Styling | Tailwind CSS 4.3.3 (`@tailwindcss/turbopack`) + shadcn/ui (new-york) + lucide-react icons |
| Forms | React Hook Form + Zod (`@hookform/resolvers`) |
| i18n | next-intl 4.17.4 — `en` default, `am` (Amharic); `om` planned |
| Backend | Supabase (Postgres + Auth + Storage + Realtime + RLS) — not yet wired |
| Testing | Playwright (E2E) + Vitest (unit) — approved, not yet installed |

## Rendering model

`cacheComponents: true` + `partialPrefetching: true` are enabled in `next.config.ts` (Next.js 16 stabilized defaults; both flags are removed in the next major).

- Data is **dynamic by default**; static shells are prerendered and dynamic content streams in.
- Opt into caching per page/component/function with the `use cache` directive, `cacheLife`, and `cacheTag`.
- `runtime = 'edge'` segment config is unsupported — all routes run on Node.js.
- Route state is preserved across client navigations via React `<Activity>` (form inputs etc. survive back/forward navigation).

## Directory layout

```
src/
  app/                  # App Router routes (locale segment added in Phase 2)
    globals.css         # design tokens (shadcn-compatible CSS vars)
  components/
    ui/                 # shadcn/ui primitives (added on demand via CLI)
    layout/             # header, footer, nav, locale switcher
    branding/           # logo, brand marks
    features/           # cross-feature composites (cards, feeds)
```

Feature modules live under `src/` as top-level domain folders:

```
src/
  authentication/       # auth forms, session helpers (UI layer)
  communities/          # discussions & networking
  recruitment/          # jobs & hiring
  events/               # events & registrations
  businesses/           # directory & promotions
  culture/              # heritage content
  messaging/            # user-to-user messaging
  notifications/        # notification center
  administration/       # admin dashboard
  lib/
    supabase/           # server/client/middleware Supabase factories
    i18n/               # routing.ts, request.ts (next-intl config)
    utils.ts            # cn() — clsx + tailwind-merge
    validations/        # shared zod schemas
  hooks/                # shared React hooks
  types/                # shared TS types + generated Supabase DB types
messages/
  en.json, am.json      # next-intl message catalogs
docs/                   # this documentation
```

Rules of thumb:

- Route files in `app/` stay thin; domain logic lives in `features`/`lib`.
- Server Components by default; `"use client"` only where interactivity requires it.
- All user-facing strings come from `messages/*.json` — no hardcoded copy.
- Supabase access goes through `lib/supabase/*` factories; never instantiate clients inline in components.

## Data & security

- Supabase Postgres with **Row Level Security on every table**; policies are written in the same migration as the table.
- Auth via Supabase Auth (`@supabase/ssr` cookie-based sessions, refreshed in middleware).
- Admin/moderator/user roles modeled in the `profiles` table; admin routes are role-gated server-side.
- Service-role key stays server-only (`SUPABASE_SERVICE_ROLE_KEY`), used exclusively in route handlers/admin jobs.

## i18n

- `next-intl` with locale-prefixed routing (`/en`, `/am`; default `en` unprefixed via `localePrefix: "as-needed"`).
- Amharic is LTR — no RTL layout needed, but an Ethiopic-capable font must be added before launch (Geist lacks Ethiopic glyphs).
- `src/lib/i18n/routing.ts` and `request.ts` are prepared; middleware + `[locale]` segment wiring lands in Phase 2.

## Design tokens

`globals.css` defines shadcn-compatible tokens (`--background`, `--primary`, `--muted`, `--destructive`, `--border`, `--ring`, `--radius`, etc.) in `oklch`, mapped into Tailwind via `@theme inline`. Light/dark follow `prefers-color-scheme` for now; a manual theme toggle can be added later. Ethiopian brand colors/fonts are intentionally not applied yet.
