# Page Inventory — smunicent.com (public site)

| Route | Title | Purpose | Key content | Forms/Actions |
|---|---|---|---|---|
| `/` | Home | Marketing landing + city discovery | Hero, featured cities, 6 feature tiles, mission pillars, leadership, testimonials, app badges | CTA → `/cities` |
| `/cities` | Cities | Full city directory | Search, region/status filters, ~40 city cards, world explorer, suggest-city | City Join buttons, waitlist links |
| `/about` | About | Brand story & mission | Origin story, quote, leadership, mission/vision, pillars, how-it-works, trust | Links to `/cities`, `/community-guidelines` |
| `/community-guidelines` | Community Guidelines | Policy | Rules, prohibited content, WhatsApp notice, report/appeal | Link → `/safety@smunicent.com`, `/contact` |
| `/safety` | Safety & Reporting | Safety policy | Reporting channels, what to include, enforcement, appeals | Links to contact/safety email |
| `/contact` | Contact | Inquiries | Contact cards, structured form | Form: name, email, reason, message, consent |
| `/waitlist` | Waitlist | Early access | Interest form, app badges | Form: name, email, city, country, opt-in, 18+, consent; accepts `?city=&country=&intent=` params |
| `/leadership/{slug}` | Leadership profile | Bio pages ×3 | Portrait, role, biography, quote, back link | — |
| `/privacy` | Privacy Policy | Legal (assumed) | — | — |
| `/terms` | Terms of Use | Legal (assumed) | — | — |
| `/child-safety` | Child Safety Standards | Legal/safety (assumed) | — | — |
| `/whatsapp-notice` | WhatsApp Notice | Legal (assumed) | — | — |
| `/delete-account` | Delete Account | Legal/account (assumed) | — | — |

## Connection map

```
/ ──► /cities ──► /waitlist?city=&country=  (coming-soon cities)
 │      │
 │      └──► "Suggest a City" → /waitlist?intent=suggest-city
 │
 ├──► /about ──► /leadership/{3 slugs} ──► back to /about
 │      └──► /community-guidelines
 │
 ├──► /community-guidelines ──► /safety, mailto:safety@, /contact
 ├──► /safety ──► /contact, mailto:safety@
 ├──► /contact ──► mailto:{info,privacy,safety}@, /privacy, /safety
 └──► /waitlist ──► /privacy, /terms
```

## Shared chrome (every page)

- Header: logo, 6 nav links, "Join Your City" CTA
- Footer: brand block, Navigate (6), Safety & Legal (7), Contact (phone/emails/address), copyright
- Skip-to-content link (`#main-content`) — accessibility present
