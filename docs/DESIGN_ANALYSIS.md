# Design Analysis — smunicent.com

Verified from compiled CSS (`/_next/static/css/*.css`) + rendered markup. Confidence noted per item.

## Typography

| Role | Font | Evidence |
|---|---|---|
| Body / UI | **Sora** (variable, via next/font) | `font-family:var(--font-sora)` throughout |
| Display / logo | **Audiowide** | `font-family:var(--font-audiowide)` on wordmark |
| Mono | system mono stack | standard Tailwind mono |

- Metric-matched fallbacks (`Sora Fallback`, `Audiowide Fallback`) → next/font `adjustFontFallback`.
- Hero scale: `2rem → 3.9rem → 4.35rem → 5rem` across `sm/lg/xl`, `tracking-tight`, `leading ~0.94–1.01`, `text-balance`.
- Body copy ~15–16px, muted descriptions `text-muted`.
- Section headings semibold, moderate tracking.

**Implication for us:** Sora + Audiowide pairing is distinctive and readable; Audiowide only fits the logo/wordmark (display headings in body copy would hurt legibility — reference uses it sparingly). Both are Google Fonts; Ethiopic coverage must be checked — Sora likely lacks Amharic glyphs, so our Amharic font strategy needs a fallback stack (e.g., Noto Sans Ethiopic) regardless.

## Color system

| Token | Value | Usage |
|---|---|---|
| Brand blue (light) | `#5EC8F8` | Gradient start, highlights |
| Primary blue | `#2563EB` | Gradient mid, icons, links |
| Deep blue | `#123FD8` / `#0F35BC` / `#163B9D` | Gradient end, dark accents |
| CTA gradient | `linear-gradient(135deg, #5EC8F8, #2563EB 55%, #123FD8)` | Primary buttons |
| Page background | `#F8FBFF` / `#FBFDFF` / `#F5FAFF` | Cool off-white surfaces |
| Card surface | `#FFFFFF` at ~90% opacity + `backdrop-blur` | Glass cards |
| Border blue | `#C9DCF8` / `#DDEAF7` | Card/input borders |
| Ink | `#07111F`, `#123043`, slate `rgb(15 23 42)` | Headings/body |
| Muted text | slate 400–500 family | Descriptions |
| Success mint | `#A7F3D0` | Status accents |
| Danger rose | `#FED5D3` | Badges/alerts |
| Ring blue | `rgb(103 181 255)` / `rgb(59 130 246/0.5)` | Focus rings |

Dark theme exists in CSS (`rgb(18 48 71)` surfaces, light-blue rings) — trigger mechanism unverified.

## Shape, depth, motion

- **Radii**: generous — buttons/cards `rounded-2xl` (16px), content surfaces `24–28px` (`--content-surface-radius:28px`), chips pill-shaped, images likely `rounded-2xl`.
- **Shadows**: soft, diffuse, blue-tinted (`rgba(13,30,59,0.13–0.16)` drop shadows; custom `shadow-soft`); CTA adds colored glow `rgba(37,99,235,0.28)` + hover lift.
- **Buttons**: `min-h-[52px]` touch targets, `font-bold`, gradient fill, `rounded-2xl`, icon + label, hover `translate-y` micro-interaction, `focus-visible` 3px outline ring.
- **Motion**: hero staggered reveals via `--hero-reveal-delay` custom property (60/120/140/220ms); `transition-all duration-[180ms] ease-out` on CTAs; `duration-300` icon nudges (`group-hover:translate-x-1`). Restraint overall — no heavy animation elsewhere observed.
- **Glassmorphism**: hero badge card uses `bg-white/[0.9] backdrop-blur` over decorative background.

## Layout patterns

- Max content width ~`max-w-3xl/5xl`-ish containers; hero is asymmetric split (text ~35rem + visual).
- Generous vertical rhythm (`py-32`-scale sections), `text-balance`/`text-pretty` on headings.
- Card grids: consistent gap, equal-height cards, image-top cards for cities/leadership.
- Decorative background imagery (subtle grid/radial) behind hero.

## What we should adopt vs. adapt

**Adopt (proven patterns):**
- Blue-trust palette with gradient CTA — fits "trust" positioning; maps cleanly onto our shadcn token system (set `--primary` to `#2563EB`-family, add gradient utility).
- Generous radii + soft shadows + glass badge cards — already compatible with our `oklch` token setup.
- City-card pattern (image + meta + status + CTA) — directly reusable for our directory.
- Section rhythm: statement → proof (features/testimonials) → CTA bands.
- Skip-link, semantic landmarks, focus-visible rings — a11y baseline.

**Adapt:**
- Sora for body is a solid choice; keep Geist or switch to Sora — decide at branding phase. Add Ethiopic fallback font regardless.
- Audiowide is very stylized — suitable only for logo/wordmark, not headings.
- Reference is brochure-ware; our platform needs denser app UI (feeds, forms, dashboards) — adopt its marketing-page language for public routes, use standard shadcn density for authenticated app surfaces.

**Do NOT copy:**
- Exact assets (city photos, portraits, logo files) — copyright; create own or license.
- Copy text verbatim — rewrite in our own voice (we share the mission, not the wording).
- "Smunicent" name/branding — our platform is a separate product; take inspiration, not identity.
