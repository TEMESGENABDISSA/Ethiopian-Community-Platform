# Internationalization

Smunicent is bilingual: **English (`en`)** and **Amharic (`am`)**, built on
`next-intl` v4 with the Next.js App Router.

## Architecture

```
src/lib/i18n/
  routing.ts    # defineRouting: locales ["en","am"], defaultLocale "en",
                # localePrefix "as-needed"  → English is unprefixed (/cities),
                # Amharic is prefixed (/am/cities). /en/* redirects to /*.
  request.ts    # getRequestConfig → loads messages/{locale}.json
  navigation.ts # createNavigation(routing) → locale-aware Link/useRouter/
                # usePathname (pathname excludes the locale prefix)
src/middleware.ts  # next-intl middleware; matcher skips api/_next/files
messages/en.json   # source-of-truth English catalog
messages/am.json   # Amharic catalog (same key structure)
```

All routes live under `src/app/[locale]/`. The `[locale]` layout:

- validates the locale via `hasLocale` + `generateStaticParams`
- sets `<html lang={locale}>`
- loads fonts: **Sora** (Latin UI) + **Noto Sans Ethiopic** (`ethiopic`
  subset, exposed as `--font-noto-ethiopic` and placed after Sora in
  `--font-sans`, so Ethiopic glyphs fall back automatically)
- passes explicit `locale` + `messages` to `NextIntlClientProvider`
- wraps the provider subtree in `<Suspense>` — required under
  `cacheComponents` because next-intl reads request headers

## URL strategy

`localePrefix: "as-needed"`: English URLs stay clean (`/cities`), Amharic
gets `/am/cities`. The `LocaleSwitcher` (header + mobile menu) calls
`router.replace(pathname, { locale })`, preserving the current page —
including query params like `?city=` on `/waitlist`.

## Message namespaces

| Namespace | Covers |
|---|---|
| `common` | app name, tagline, skip link, shared actions |
| `nav` / `footer` / `localeSwitcher` | navigation labels, footer columns, language picker |
| `home` | hero, cities teaser, feature tiles, mission pillars, leadership/testimonial headings, app-download band |
| `cities` | directory labels, filters (incl. `regions.*`), world explorer, suggest-city CTA |
| `about` | full About page copy |
| `leadership` / `leaders` | profile labels; per-slug role/bio/quote |
| `contact` | inquiry cards, form labels, reason options (`reasons.*`), notices |
| `waitlist` | benefits, form labels, consent |
| `deleteAccount` | full deletion-request page + form |
| `legalPages` | titles/subtitles of the six policy pages |
| `legal` | shared "last updated", official-language notice |
| `forms` | shared Zod validation messages (localized per render) |
| `testimonials` | testimonial quotes |
| `metadata` | per-page `<title>` values via `generateMetadata` |

Rich text uses ICU markup (`t.rich`) for inline links, e.g.
`<privacy>Privacy Policy</privacy>` in consent copy.

## Localization rules

- **UI chrome is fully translated** — nav, footer, forms, buttons, badges,
  toasts, validation errors, metadata.
- **Legal/policy bodies remain English** and are marked as the authoritative
  version; a localized notice (`legal.englishNotice*`) is shown on non-`en`
  locales until certified translations exist.
- **Leadership long-form bios** (Tamirat's extended biography) remain
  English; roles, card bios, and quotes are translated.
- **Proper nouns stay Latin** — city/country names, leader names, brand
  "Smunicent" wordmark.
- **User-generated content is never auto-translated.** When translation
  ships later, it must be explicitly labeled as machine/human translation.

## Adding a locale (e.g. Afaan Oromo `om`)

1. Add `"om"` to `routing.locales` in `src/lib/i18n/routing.ts`.
2. Create `messages/om.json` with the same key structure (copy `en.json`).
3. Add a font covering the script if needed (e.g. `Noto_Sans_Oromo` is
   covered by Noto Sans Ethiopic's repertoire for Latin-based Oromo; verify
   glyph coverage before launch).
4. Add a `localeSwitcher.om` label.
5. No component or route changes required — keys, not code, drive content.

## Forms & validation

Zod schemas are built inside components from `useTranslations("forms")`,
so validation messages render in the active locale. Toasts use
`tf("backendPending")` until the backend phase wires real submissions.

## Testing checklist

- `/` renders English; `/am` renders Amharic; `/en/*` redirects to `/*`.
- Switcher preserves path + query (`/am/waitlist?city=…` ↔ `/waitlist?city=…`).
- `<html lang>` matches the locale; Ethiopic text renders in Noto Sans
  Ethiopic without tofu/overflow at mobile widths.
- Long Amharic strings (legal subtitles, nav) checked for wrapping.
