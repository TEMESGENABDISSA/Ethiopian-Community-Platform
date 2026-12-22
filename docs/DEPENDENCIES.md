# Dependencies

Versions as installed by `npm install` on 2026-12-22. Check `package-lock.json` for exact resolved versions.

## Runtime dependencies

| Package | Version | Purpose |
|---|---|---|
| next | 16.5.3 | App Router framework (pinned) |
| react / react-dom | 19.3.1 | UI runtime (pinned) |
| lucide-react | ^1.95.0 | Icon library (shadcn `iconLibrary: lucide`) |
| clsx | ^2.1.1 | Conditional class names |
| tailwind-merge | ^3.7.3 | Tailwind class conflict resolution (used by `cn()`) |
| class-variance-authority | ^0.7.1 | shadcn component variants |
| zod | ^4.6.7 | Schema validation (forms + API payloads) |
| react-hook-form | ^7.94.0 | Form state management |
| @hookform/resolvers | ^7.0.25 | Zod ↔ RHF adapter |
| next-intl | ^4.17.4 | i18n routing + message catalogs |

## Dev dependencies

| Package | Version | Purpose |
|---|---|---|
| typescript | ^5 | Strict-mode type checking |
| @types/node / react / react-dom | ^20 / ^19 / ^19 | Type definitions |
| tailwindcss + @tailwindcss/turbopack | 4.3.3 | Styling engine |
| eslint + eslint-config-next | ^10 / 16.5.3 | Linting |

## Approved but NOT yet installed

Install when the relevant phase begins:

- `@supabase/supabase-js`, `@supabase/ssr` — Phase 2 (backend/auth)
- `vitest`, `@vitejs/plugin-react`, `@testing-library/react` — Phase 6
- `@playwright/test` — Phase 6

## Notes

- npm emitted `EBADENGINE` warnings for transitive deps (`hookified`, `hashery`) requiring Node ≥22.18; local Node is v22.17.1. Everything builds, but upgrading Node to ≥22.18 is recommended before production deploys.
- eslint-plugin-import / jsx-a11y / react peer warnings (expect eslint ≤9, project has ^10) are pre-existing `eslint-config-next` peer-range noise; lint runs clean.
- `next-intl` 4.x config files live in `src/lib/i18n/`; routing is defined but middleware/`[locale]` wiring is deferred to Phase 2.
