# Reference Analysis — smunicent.com

Analysis date: 2026-12-22. Sources: public pages fetched as rendered text, plus raw HTML/CSS of the homepage (`/_next/static/css/*.css`) for typography, color, and layout-token verification. The reference site is itself a Next.js app.

> Scope note: this documents the **public marketing website only**. The actual product (iOS/Android app) is not publicly accessible; app features described below come from marketing copy, not observed UI.

## 1. Homepage structure (`/`)

Top-to-bottom sections:

1. **Header/nav** — logo + wordmark "SMUNICENT", links: Home, Cities, About, Guidelines, Waitlist, Contact; CTA button "Join Your City" → `/cities`.
2. **Hero** — headline "Your Digital Homeland", subhead describing the platform, primary CTA "Join Your City Community" → `/cities`, shield-check badge card ("One community. Many cities…"), and a hero visual composed of floating phone mockups (chat directory, personal profile, city feed) with staggered reveal animation (`data-hero-reveal` delays 60–220ms).
3. **City directory teaser** — "Find your city community" heading, "Featured Cities" filter chips (Active / Coming Soon implied), grid of city cards: image, city name, country, "Approx. N+ members", Join button or "Coming soon" + "Join Waitlist" link (`/waitlist?city=…&country=…`).
4. **"What You'll Find Inside"** — 6 feature tiles: Community Chat, Jobs & Opportunities, Housing & Relocation, Local Events, Recommendations, Culture & Belonging.
5. **Mission band** — "Connect, belong, and grow together." + 4 pillars (Connect locally / Belong anywhere / Find opportunities / Grow together) + link to `/about`.
6. **Leadership team** — 3 profile cards (photo, name, title, short bio, "View Profile" → `/leadership/{slug}`).
7. **Testimonials** — heading "Feedback from members." + 3 quote cards with first-name + last-initial attribution (Mikias T., Selam W., Hana G.).
8. **App promo band** — "Your Community, Connected" with App Store / Google Play badges and feature bullets (Connect / Discover / Stay informed).
9. **Footer** — logo, tagline, 3 link columns (Navigate, Safety & Legal, Contact) + physical address + copyright.

## 2. Navigation and menus

- Single-level horizontal nav; no dropdowns observed. 6 links + 1 CTA.
- "Join Your City" CTA appears in header and hero — routes to `/cities`.
- Mobile menu behavior not verifiable from text extraction (hamburger/drawer presumed; flagged below).
- Footer has a much larger link set than the header, including legal pages not in the main nav.

## 3. Hero section

- Split layout (text left / visual right on desktop; visual likely stacks on mobile — classes show `max-sm:order-last`).
- Headline uses fluid sizing: `text-[2rem]` → `sm:3.9rem` → `lg:4.35rem` → `xl:5rem`, `tracking-tight`, `text-balance`.
- CTA is a large gradient pill (`rounded-2xl`, blue gradient `135deg #5EC8F8 → #2563EB → #123FD8`, soft blue shadow, hover lift `-translate-y-px`).
- Decorative elements: shield-check icon in a rounded glass card, floating phone mockups with perspective rotation (`rotate-[4deg]`), animated entrance.
- Background uses subtle radial/grid pattern imagery (`bg-[url(...)]`).

## 4. Typography and font hierarchy

Verified from compiled CSS:

- **Body/UI font: Sora** (`--font-sora`), weights include semibold headings.
- **Display/logo font: Audiowide** (`--font-audiowide`) — used for the SMUNICENT wordmark/logo treatment.
- Fallbacks: system-ui sans stack; `Sora Fallback`/`Audiowide Fallback` metric-matched fallbacks (next/font pattern).
- Hierarchy: hero ~5rem semibold tight-tracking → section headings ~2–3rem → card titles smaller → body 15–16px / muted descriptions.
- Text colors: foreground near-black (`rgb(15 23 42)` family), muted slate (`rgb(100–148 …)`), accent blue.

## 5. Colors and visual identity

Verified palette:

- **Primary blue gradient**: `#5EC8F8 → #2563EB → #123FD8` (CTA buttons).
- **Blues**: `#2563EB`, `#315BDE`, `#1D4ED8`, `#2458D6`, `#163B9D`, `#0F35BC`.
- **Light surfaces**: `#F8FBFF`, `#FBFDFF`, `#F5FAFF`, `#EFF6FF`, `#EAF4FF`, `#E6F1FF`, `#DDEAF7`, `#C9DCF8` (borders).
- **Dark ink**: `#07111F` / `#123043`-family text.
- **Accents**: sky `#67B5FF`/`#A4D9FF` rings, mint `#A7F3D0` (success states), rose `#FED5D3` (badges).
- **Shape language**: large radii — `rounded-2xl` buttons/cards, `24px`/`28px` content surfaces, pill chips.
- **Shadows**: soft diffuse (`shadow-soft` custom utility; drop-shadows `rgba(13,30,59,0.13–0.16)`), blue-tinted CTA glow `rgba(37,99,235,0.28)`.
- **Dark mode**: CSS contains dark-theme ring colors (`rgb(103 181 255)`, `rgb(18 48 71)` bg) — a dark theme exists, exact trigger (media query vs toggle) not verified.

Identity: "digital homeland" for the Habesha (Ethiopian/Eritrean) diaspora; blue = trust/tech, warm community messaging; coin motif ("Smunicent" = 25-cent coin) used in brand story.

## 6. Images and illustrations

- City cards each have a **city image** (photo or illustration per city — Riyadh, Jeddah, Johannesburg, DMV, London, Edmonton, Ottawa, Winnipeg, Vancouver, Frankfurt…).
- Hero uses **app screenshot mockups** (chat directory, personal profile, home feed) inside phone frames, floating with rotation.
- Leadership cards use **portrait photos**.
- Brand logo is a distinct mark + "SMUNICENT" wordmark in Audiowide.
- Asset hosting: Next.js `/_next/image` optimized webp sources under `/app/` paths.

## 7. City directory

Two surfaces:

- **Homepage teaser**: "Featured Cities" — subset (Riyadh, Jeddah, Johannesburg, DMV, London active; Edmonton, Ottawa, Winnipeg, Vancouver, Frankfurt coming soon).
- **`/cities` page**: full directory grouped by region — North America, Europe, Middle East, Africa, Asia-Pacific, Global — with:
  - Search input ("Search cities")
  - Filter chips: All / North America / Europe / Middle East / Africa / Asia-Pacific / Latin America / Global / Active / Coming Soon
  - ~40 city cards across 16 countries, each: image, name, country, member count ("Approx. N+ members"), status badge (Active / Coming Soon), Join button or "Join Waitlist" (`/waitlist?city=…&country=…`).
  - "Smunicent Around the World" section: interactive-ish country list ("Hover over or select a highlighted country to see its active cities") — implies a **map or choropleth** with hover interaction; 36 active cities stat.
  - "Don't see your city?" → `/waitlist?intent=suggest-city` (Suggest a City).

Join mechanics: homepage copy says active cities join "through WhatsApp" — Join buttons likely deep-link to WhatsApp groups or the app store; exact `href` targets not fully verified from text extraction (see §15).

## 8. Community sections

Public site has **no live community features** — no forums, feeds, or user-generated content publicly visible. Community is represented only through marketing sections (feature tiles, testimonials) and the app-store badges. All actual community functionality (posts, chat, profiles) lives in the mobile app.

## 9. About page (`/about`)

Sections:

1. Hero statement — "A digital homeland for connection, support, and growth."
2. **Origin story** — "Small beginnings. Shared purpose." Long-form narrative: name etymology (Amharic 25-cent coin), founder's childhood first sale, diaspora problem statement.
3. Pull quote — "Small acts of support can grow into meaningful change."
4. Leadership team (same 3 cards as homepage).
5. Mission / Vision statements.
6. "Built on" pillars — Connection (Local bonds), Trust (Safe spaces), Opportunity (Resources & growth), Belonging.
7. "Starting city by city" — 3-step how-it-works (Join your city → Build connected community → Connect through the app).
8. "Built with trust in mind" — moderation/privacy/helpful-participation cards + WhatsApp privacy note + link to guidelines.

## 10. Leadership section

- 3 members: **Tamirat L. Zenebe** (Founder & CEO), **Nebil K. Seman** (Co-Founder & CTO), **Kassahun Z. Woldemariam** (Co-Founder & CMO).
- Cards: portrait, name, title, 1–2 sentence bio, "View Profile" link.
- Detail pages: `/leadership/tamirat-zenebe`, `/leadership/nebil-seman`, `/leadership/kassahun-woldemariam` — portrait, name, role, Biography section, Personal Quote blockquote, "Back" link.

## 11. Testimonials

- Section "Feedback from members." — 3 quote cards with short testimonial text and attribution as **first name + last initial** (Mikias T., Selam W., Hana G.).
- Themes: trusted local guidance, local focus/trust, practical use (referrals, events, housing).
- No photos/ratings/stars observed on testimonial cards.

## 12. Footer

Consistent across all pages:

- Brand block: logo, "SMUNICENT", tagline "Your Digital Homeland".
- **Navigate**: Home, Cities, About, Guidelines, Waitlist, Contact.
- **Safety & Legal** (8 links): Community Guidelines `/community-guidelines`, Safety & Reporting `/safety`, Child Safety Standards `/child-safety`, WhatsApp Notice `/whatsapp-notice`, Privacy Policy `/privacy`, Delete Account `/delete-account`, Terms of Use `/terms`.
- **Contact**: phone `+1 (469) 841-4153`, `info@`, `safety@` emails, US address (Dallas, TX).
- Copyright "© 2026 Smunicent LLC."
- Repeated "Your Community, Connected" app-promo strip appears above footer on homepage.

## 13. Mobile responsiveness

- Fluid type scale and `min-h-[52px]` touch targets; grid layouts collapse to single column (`max-sm:order-last`, `sm:`/`lg:`/`xl:` breakpoints throughout).
- Hero phone mockups hidden below `xl` (`hidden … xl:block`) — mobile gets simplified hero.
- City grids and filter chips designed to wrap/scroll on small screens.
- Exact mobile nav pattern (hamburger vs. bottom bar) **not verifiable** without a rendered browser viewport — flagged.

## 14. Links and interactive elements

| Element | Target | Type |
|---|---|---|
| Nav links | `/`, `/cities`, `/about`, `/community-guidelines`, `/waitlist`, `/contact` | Internal |
| "Join Your City" (header/hero) | `/cities` | Internal CTA |
| City card "Join" | Not fully resolved — likely WhatsApp deep link or app store | External? verify |
| City card "Join Waitlist" | `/waitlist?city=…&country=…` | Internal, prefilled form |
| "View Profile" (leadership) | `/leadership/{slug}` | Internal |
| "Suggest a City" | `/waitlist?intent=suggest-city` | Internal |
| App badges | App Store / Google Play listings | External |
| Contact details | `tel:`, `mailto:` | Protocol links |
| Cities page | search input, region/status filter chips, country hover/select interaction | Client-side interactive |

## 15. Publicly accessible additional pages

Confirmed fetched:

- `/cities` — full directory + map-like explorer + suggest-city CTA
- `/about` — story, mission/vision, leadership, trust
- `/community-guidelines` — full policy text (prohibited content list, reporting/appeals)
- `/waitlist` — early-access form (name, email, city, country, opt-in checkbox, 18+ confirmation, privacy/terms consent)
- `/contact` — contact details + structured form (name, email, reason dropdown incl. Safety Concern/Privacy/Account Deletion, message, privacy consent)
- `/safety` — Safety & Reporting policy (report channels, what to include, enforcement actions)
- `/leadership/tamirat-zenebe` — profile page (others assumed identical pattern)

Linked but not fetched in detail (standard legal/policy pages, assumed present): `/privacy`, `/terms`, `/child-safety`, `/whatsapp-notice`, `/delete-account`.

## Cannot be verified from public access

- Authenticated app experience (feeds, chat, profiles, business accounts) — app-only.
- Exact `href` of city "Join" buttons (WhatsApp vs. app store vs. internal).
- Whether the "Around the World" explorer is a real map (SVG/geo) or styled list — markup suggests interactive country selection.
- Mobile nav pattern, dark-mode toggle mechanism, animation details beyond hero reveals.
- Form backends (waitlist/contact submit endpoints), rate limiting, spam protection.
- Whether member counts are live or static marketing figures.
- Leadership pages for Nebil Seman and Kassahun Woldemariam (assumed same template).
- Asset licenses — city photos/illustrations and portraits should not be reused without authorization.
