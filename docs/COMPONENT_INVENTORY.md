# Component Inventory — smunicent.com

Reusable components identified across pages, mapped to our planned `src/components/` structure. "Reuse" = appears on 2+ pages or is a repeated pattern.

## Layout / chrome

| Component | Seen on | Notes for our build |
|---|---|---|
| `SiteHeader` | All | Logo + nav + CTA; needs mobile menu (pattern unverified) |
| `SiteFooter` | All | 3 link columns + contact block + copyright |
| `SkipToContent` | All | `#main-content` anchor — keep for a11y |
| `PageHero` | All inner pages | Small title/subtitle header variant (distinct from home hero) |
| `SectionHeading` | Home, About | Eyebrow + title + optional subtitle pattern |

## Home-specific

| Component | Notes |
|---|---|
| `HeroSection` | Split text/visual, gradient CTA, floating phone mockups, staggered reveal animation |
| `TrustBadgeCard` | Glass card w/ shield-check icon + one-liner |
| `FeaturedCities` | City card grid + status filter chips |
| `FeatureTileGrid` | 6 icon tiles (chat, jobs, housing, events, recommendations, culture) |
| `PillarGrid` | 4 mission pillars (connect/belong/opportunities/grow) |
| `LeadershipGrid` | 3 profile cards |
| `TestimonialGrid` | 3 quote cards, name+initial attribution |
| `AppPromoBand` | Store badges + feature bullets |

## Directory

| Component | Notes |
|---|---|
| `CityCard` | Image, name, country, member count, status badge, Join/Waitlist action — **core reusable component** |
| `CitySearch` | Input filtering city cards |
| `FilterChips` | Region + status filters (All/NA/EU/ME/AF/APAC/LatAm/Global/Active/ComingSoon) |
| `RegionGroup` | Section header per region on `/cities` |
| `WorldExplorer` | Country list w/ hover/select → active cities; possibly map-based (unverified) |
| `SuggestCityCTA` | Banner → waitlist intent |

## Content / marketing

| Component | Notes |
|---|---|
| `LeadershipCard` | Portrait, name, role, bio, View Profile link |
| `LeadershipProfilePage` | Portrait header, Biography, blockquote Personal Quote, Back link |
| `QuoteBlock` | Large pull-quote used in About + leadership |
| `MissionVisionCards` | Two-statement cards |
| `BuiltOnPillars` | 3-item icon cards (Connection/Trust/Belonging) |
| `StepList` | Numbered how-it-works (3 steps on About) |
| `TrustCards` | Moderation/privacy/participation cards + WhatsApp note |
| `TestimonialCard` | Quote + attribution |
| `AppBadge` | App Store / Google Play buttons |
| `LegalPage` | Long-form text page template (guidelines/safety/privacy/etc.) — headings, lists, callout notes |

## Forms

| Component | Fields | Validation hints |
|---|---|---|
| `ContactForm` | name, email, reason(select), message, privacy consent | Reason enum incl. Safety/Privacy/Deletion; 18+ note; not for emergencies disclaimer |
| `WaitlistForm` | name, email, city, country, updates opt-in, 18+ confirm, privacy+terms consent | Prefill via `?city=&country=&intent=`; consent copy references Privacy Policy + Terms |

## Mapping to our structure

```
src/components/
  ui/          # shadcn primitives: button, card, badge, input, select, checkbox, avatar
  layout/      # SiteHeader, SiteFooter, SkipToContent, PageHero, SectionHeading, LocaleSwitcher
  branding/    # Logo (wordmark + mark), AppBadge
  features/    # CityCard, FilterChips, CitySearch, WorldExplorer, HeroSection,
               # FeatureTileGrid, PillarGrid, LeadershipCard/Grid, TestimonialGrid,
               # AppPromoBand, QuoteBlock, StepList, TrustCards, LegalPage, forms
```

Note: our approved domain folders (`communities/`, `recruitment/`, `events/`, `businesses/`, `culture/`, `messaging/`, `notifications/`, `administration/`) go **beyond** the reference site's scope — the reference is a marketing site + companion app. Our platform merges both: the marketing pages above map to our public routes, while the app features (discussions, jobs, events, directory, messaging) are net-new product surfaces the reference only describes in copy.
