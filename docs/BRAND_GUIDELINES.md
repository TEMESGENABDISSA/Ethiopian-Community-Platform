# Brand Guidelines — Ethiopian Community Platform

Status: **Approved** (2026-12-22). Decisions: keep name "Smunicent"; emblem = abstract 8-point star in circular ring; logo produced as code SVG now; typography = Sora only (Noto Sans Ethiopic to be added for Amharic).
Date: 2026-12-22.

The reference site (smunicent.com) was a structural/functional benchmark only. This document defines our own identity. No assets, logos, photography, or copy are copied from it.

---

## 1. Brand strategy

### Positioning

A **modern international technology platform** for the Ethiopian (Habesha) community worldwide — not a heritage-themed niche site. Ethiopian identity is expressed through color, craft details, and tone, never through decoration.

### Personality

| Trait | Expression |
|---|---|
| Trustworthy | Precise, honest copy; verified-feeling UI; no hype |
| Warm | Human, communal language; welcoming empty states |
| Modern | Clean grids, confident whitespace, fast interactions |
| Rooted | Heritage palette + one meaningful symbol, used sparingly |
| Global | Works equally for members in Addis Ababa, Dallas, Dubai, London |

### Name & voice

Working name remains the project codename; a final product name is an open decision (see §9). Voice: clear, encouraging, practical — "your people, your city, your opportunities." Avoid flag-waving clichés; let the palette and symbol carry heritage.

### The coin concept (logo inspiration)

The Ethiopian 25-cent coin ("smunicent") is the conceptual seed: **small beginnings, lasting value, shared currency of community**. We take the *idea* — a circle, a stamped center, radial symmetry — not the artwork.

- **Do:** original geometric emblem built on circle/radial geometry; optionally a subtle inner motif (e.g., a simplified star or woven-line pattern) rendered in our own style.
- **Don't:** reproduce the coin's portrait, text, or official design; use currency imagery literally; clip-art of coins.

---

## 2. Logo design brief

### Primary mark (proposed direction)

A **circular emblem** — think app-icon logic, not literal coin:

- Outer ring (coin rim) rendered as a clean double-circle or segmented ring.
- Inner field containing an **original geometric motif**: a 8-point star / woven radial pattern (Ethiopian `tibeb`-style geometry, abstracted — not a copied traditional pattern).
- One accent element in heritage gold to create a focal point.
- Works at 16px (favicon) to billboard size; single-color variant required.

### Variants to produce

1. Full-color emblem + wordmark
2. Monochrome (single ink) emblem
3. Wordmark-only lockup
4. App icon (emblem on solid field)
5. Reversed (light-on-dark) versions

### Typography for wordmark

Geometric sans with character — candidates to test: **Sora** (already installed), **Manrope**, or **Space Grotesk**. Final pick after logo sketching. The wordmark should feel international, not "ethnic stylized."

### Clear space & misuse

- Minimum clear space = height of the inner motif on all sides.
- Never rotate, stretch, outline, or place on busy photography without a scrim.
- Never combine with flag colors in ways that imply official endorsement.

---

## 3. Color palette

Heritage-inspired but calibrated for a tech product. Neutrals do 80% of the work; heritage colors are accents.

### Core tokens (maps to our existing CSS variables)

| Token | Name | Hex | oklch approx | Usage |
|---|---|---|---|---|
| `--background` | Warm Ivory | `#FAF7F0` | `oklch(0.97 0.01 90)` | Page background |
| `--foreground` | Charcoal | `#1C1917` | `oklch(0.21 0.01 60)` | Primary text |
| `--card` | Ivory White | `#FFFFFF` | `oklch(1 0 0)` | Cards, surfaces |
| `--muted` | Sand | `#F0EAE0` | `oklch(0.93 0.02 85)` | Subtle fills |
| `--border` | Stone Line | `#E3DCCF` | `oklch(0.88 0.02 80)` | Borders |
| `--primary` | Heritage Green | `#1E5631`→`#14532D` range; pick `#166534` | `oklch(0.42 0.09 155)` | Primary actions, links, brand |
| `--primary-foreground` | Ivory | `#FAF7F0` | — | Text on green |
| `--accent` | Heritage Gold | `#C9A227` | `oklch(0.72 0.12 85)` | Highlights, badges, focus moments |
| `--accent-foreground` | Charcoal | `#1C1917` | — | Text on gold |
| `--secondary` | Terracotta Red (sparingly) | `#A63D2F` | `oklch(0.48 0.13 35)` | Alerts-of-pride, cultural moments, badges |
| `--secondary-foreground` | Ivory | `#FAF7F0` | — | Text on red |
| `--destructive` | Alert Red | `#B42318` | — | Errors/danger only |
| `--ring` | Gold | `#C9A227` | — | Focus rings |

> Exact values to be fine-tuned for contrast (WCAG AA) during implementation. Gold is for **moments**, not surfaces — buttons, icons, dividers, badges. Green is the workhorse brand color. Red is rare (cultural pride accents, e.g., heritage section headers).

### Color usage rules

- **Green** = brand, primary CTAs, active states, links.
- **Gold** = accent only: icons, underlines, badges, the coin emblem's inner element, hover glows.
- **Red** = sparing cultural accent; never for generic errors (that's `--destructive`).
- **Ivory/charcoal neutrals** = 80% of every screen.

### Dark mode

Deep green-charcoal background (`#14201A`-family), ivory text, gold accents — keeps brand at night without becoming a different product.

---

## 4. Typography system

| Role | Font | Notes |
|---|---|---|
| UI / body | **Sora** (already installed) | Geometric, modern, excellent legibility; keep for UI |
| Display / headings | **Sora** semibold-bounds or **Space Grotesk** | Decide with logo; avoid serif "ethnic" fonts |
| Wordmark / logo | Candidate: Manrope / Space Grotesk | See §2 |
| Amharic | **Noto Sans Ethiopic** (fallback stack) | Required for `/am` locale; must be added when i18n lands |
| Mono | Geist Mono (already installed) | Code/technical only |

Scale (Tailwind defaults, tuned): display `text-5xl–6xl` tight tracking; h2 `text-3xl–4xl`; body `15–16px`; captions `text-sm`.

**Rule:** no script/ethnic display fonts for headings. Ethiopian pride comes from content and color, not typography costume.

---

## 5. Component styling direction

- **Buttons:** green primary (`--primary`), ivory text; secondary = ivory with green border; gold used for accent CTAs on dark/green surfaces only. Radius `rounded-xl` (1rem-family), min-height 44–52px.
- **Cards:** ivory surface, stone border, soft warm shadow (`rgba(28,25,23,0.06)`), `rounded-2xl`. City cards keep image-top pattern.
- **Emblem usage:** logo in header/footer; small emblem as section bullet or badge marker; never repeated as background pattern.
- **Cultural patterns:** a single `tibeb`-inspired SVG divider or corner ornament permitted **once per page max** (e.g., footer top edge, hero side accent). No patterned section backgrounds.
- **Icons:** Lucide, 1.5–2px stroke, green or charcoal; gold only for emphasis icons.
- **Imagery in UI:** photography fills cards/hero; UI chrome stays clean.

---

## 6. Photography & illustration direction

- **Photography:** authentic contemporary Ethiopian/diaspora life — community gatherings, city professionals, food, faith/culture moments, landscapes. Warm natural light, real people, diverse cities (Addis + diaspora). Avoid stock-photo stereotypes (only meskers/imceet/baskets).
- **Illustration:** optional flat/geometric spot illustrations for empty states and onboarding — abstract, green/gold/ivory palette, minimal.
- **What we don't do:** clip-art, cartoon "Africa," traditional dress clip-art, flag mosaics.

---

## 7. Brand application examples

| Surface | Treatment |
|---|---|
| Homepage hero | Ivory bg, charcoal headline, green CTA, gold emblem watermark at low opacity (optional) |
| City cards | Photo top, ivory body, green "Active" pill, gold member-count accent |
| Section headers | Charcoal heading, green eyebrow, optional thin gold rule |
| Footer | Deep green background, ivory text, gold emblem |
| Admin/dashboard | Neutral ivory/charcoal, green primary actions — brand stays subtle |
| Auth screens | Centered card, emblem + wordmark, green CTA |

---

## 8. Do / Don't summary

**Do** use green as the dominant brand color; gold sparingly; real photography; clean modern layout; original emblem.

**Don't** use flags as decoration; don't make every section "cultural"; don't use red/green/yellow together as a tricolor block; don't use official Ethiopian symbols (e.g., exact national emblem, carrying-people motif) as logo; don't copy coin artwork.

---

## 9. Decisions (approved 2026-12-22)

1. **Name:** keep "Smunicent".
2. **Emblem:** abstract 8-point star inside a double circular ring, gold center — implemented as `src/components/branding/Emblem.tsx` (original SVG, no copied artwork).
3. **Logo scope:** code SVG emblem + Sora wordmark (`src/components/branding/Logo.tsx`).
4. **Typography:** Sora for everything; Audiowide removed. Noto Sans Ethiopic still required for `/am` locale.
