# Design System

Ethiopian Community Platform — implementation reference. Brand rationale lives in `BRAND_GUIDELINES.md`; this file documents the *code-level* system.

## 1. Tokens (`src/app/globals.css`)

All tokens are CSS custom properties mapped into Tailwind via `@theme inline`. Never hardcode colors in components — use token utilities (`bg-primary`, `text-muted-foreground`, etc.).

### Color

| Token | Light | Dark | Role |
|---|---|---|---|
| `background` | `#FAF7F0` ivory | `#14201A` green-charcoal | Page bg |
| `foreground` | `#1C1917` charcoal | `#FAF7F0` | Primary text |
| `card` / `popover` | `#FFFFFF` | `#1D2B23` | Surfaces |
| `primary` | `#166534` forest green | `#4ADE80` | Brand, CTAs, links, active |
| `primary-foreground` | `#FAF7F0` | `#14201A` | Text on primary |
| `secondary` / `muted` | `#F0EAE0` sand | `#2A3D32` | Subtle fills |
| `muted-foreground` | `#6B6257` | `#A8B5A8` | Secondary text |
| `accent` | `#F3EAD3` gold-tint | `#3A3423` | Hover/selected fills |
| `gold` | `#C9A227` | `#D4AF37` | Accent moments only |
| `cultural-red` | `#A63D2F` | `#C05A4A` | Rare pride accents |
| `destructive` | `#B42318` | `#F87171` | Errors/danger only |
| `border` / `input` | `#E3DCCC` / `#D8CDB8` | gold-tinted | Lines, fields |
| `ring` | `#C9A227` gold | `#D4AF37` | Focus rings |

**Usage rules:** green = workhorse (CTAs, links, active states); gold = moments (emblem, badges, focus); cultural red = rare accents; destructive red = errors only.

### Radius

`--radius: 0.75rem` base → utilities `rounded-sm/md/lg/xl`. Cards/buttons use `rounded-xl`–`rounded-2xl`.

### Elevation (custom shadow tokens)

| Utility | Use |
|---|---|
| `shadow-card` | Default cards, panels |
| `shadow-raised` | Dropdowns, dialogs, toasts, hover-elevated cards |
| `shadow-brand` / `shadow-brand-hover` | Primary CTA resting/hover glow |

### Typography

- **Sora** (`--font-sora`) — sole UI/brand typeface; weights 400–800.
- **Geist Mono** (`--font-geist-mono`) — code/technical only.
- Scale: display `text-4xl–6xl font-semibold tracking-tight`; section `text-3xl–4xl`; card titles `text-lg font-semibold`; body `text-sm/base`; meta `text-sm text-muted-foreground`.
- Amharic: Noto Sans Ethiopic will be added to the stack when `/am` ships.

### Spacing & breakpoints

- Spacing: Tailwind default scale; section rhythm = `py-16 sm:py-24`, container `max-w-6xl px-4 sm:px-6`.
- Breakpoints (defaults): `sm 640 · md 768 · lg 1024 · xl 1280 · 2xl 1536`.
- Touch targets ≥ 44px (`min-h-11` inputs/buttons).

## 2. Primitives (`src/components/ui/`)

hand-rolled shadcn-style API (no Radix deps yet — swap-in ready):

| Component | API | Notes |
|---|---|---|
| `button` | `<Button variant size>` + `buttonVariants()` for links | variants: default, secondary, outline, ghost, destructive, gold, link; sizes sm/default/lg/icon |
| `card` | `Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter` | `shadow-card` baked in |
| `badge` | `<Badge variant>` | default, secondary, outline, success, gold |
| `input` | `Input, Textarea, Select` | shared field styling, `min-h-11` |
| `label` | `Label` | field label style |
| `dialog` | `<Dialog open onOpenChange>` | accessible overlay panel (Esc/backdrop close, scroll lock); used by mobile nav |
| `dropdown-menu` | `DropdownMenu` + `DropdownMenuItem` | Esc/outside-click close; for future user menus |
| `toast` | `ToastProvider` + `useToast()` | bottom-right notifications, 5s auto-dismiss, `aria-live` |

## 3. Layout & features (`src/components/`)

- `layout/` — `SiteHeader`, `DesktopNavigation`, `MobileNavigation` (Dialog-based), `SiteFooter`
- `branding/` — `Emblem` (SVG mark), `Wordmark`, `Logo`
- `features/` — page sections & composites (hero, city cards/directory, forms, legal template, etc.)

## 4. Rules

1. **Compose, don't re-style.** Pages assemble primitives + feature components; no per-page CSS overrides or arbitrary values where a token exists.
2. **Buttons/links:** CTAs use `buttonVariants()` (works on `next/link`); actions use `<Button>`.
3. **Cards:** use `<Card>` or the shared `rounded-2xl border-border bg-card shadow-card` pattern — never `shadow-sm` (mapped to `shadow-card`).
4. **Forms:** `Input`/`Textarea`/`Select` + `Label` + RHF/Zod + `FieldError` pattern (see `WaitlistForm`).
5. **Feedback:** toasts for transient confirmations; inline `FieldError`/cards for form states.
6. **Icons:** Lucide only, `h-4 w-4`–`h-6 w-6`, inherit text color.
7. **Accessibility:** skip-link, landmarks, `aria-label` on icon buttons, focus-visible rings (gold), 44px targets, `aria-live` toasts.
8. **Heritage restraint:** gold/red only via tokens on accents — emblem, badges, small marks. No pattern backgrounds.

## 5. Known gaps / next steps

- `sidebar`, `tabs`, `table`, `avatar`, `skeleton` primitives — add when authenticated app/admin UI lands (Phase 5+).
- Real Radix-backed primitives can replace hand-rolled dialog/dropdown if complex behavior is needed.
- City/leadership imagery still placeholders pending licensed photography.
