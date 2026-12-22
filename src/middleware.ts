import createMiddleware from "next-intl/middleware";
import { routing } from "@/lib/i18n/routing";
import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

const intlMiddleware = createMiddleware(routing);

// Routes that require an authenticated session. Matching is done on the
// locale-stripped path so both /x and /en/x, /am/x forms are covered.
const PROTECTED_PREFIXES = [
  "/account",
  "/messages",
  "/notifications",
  "/moderation",
  "/admin",
  "/candidate",
  "/employer",
  "/business/mine",
  "/jobs/new",
  "/jobs/applications",
  "/jobs/saved",
  "/businesses/new",
  "/promotions/new",
  "/culture/submit",
];

// Dynamic edit/manage routes: /jobs/<id>/edit, /events/<id>/edit,
// /businesses/<slug>/edit, /promotions/<id>/edit
const PROTECTED_PATTERNS = [
  /^\/(jobs|events|businesses|promotions)\/[^/]+\/edit$/,
];

function isProtectedPath(barePath: string): boolean {
  return (
    PROTECTED_PREFIXES.some(
      (p) => barePath === p || barePath.startsWith(`${p}/`),
    ) || PROTECTED_PATTERNS.some((re) => re.test(barePath))
  );
}

export default async function middleware(request: NextRequest) {
  // Refresh the Supabase session cookie on every request, then let
  // next-intl handle locale routing on the resulting response.
  let supabaseResponse = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value),
          );
          supabaseResponse = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options),
          );
        },
      },
    },
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { pathname } = request.nextUrl;
  const barePath = pathname.replace(/^\/(en|am)(?=\/|$)/, "") || "/";

  if (isProtectedPath(barePath) && !user) {
    const localePrefix = pathname.match(/^\/(en|am)(?=\/|$)/)?.[0] ?? "";
    const loginUrl = new URL(`${localePrefix}/login`, request.url);
    loginUrl.searchParams.set("next", pathname);
    const redirectResponse = NextResponse.redirect(loginUrl);
    supabaseResponse.cookies.getAll().forEach((cookie) => {
      redirectResponse.cookies.set(cookie);
    });
    return redirectResponse;
  }

  const intlResponse = intlMiddleware(request);
  supabaseResponse.cookies.getAll().forEach((cookie) => {
    intlResponse.cookies.set(cookie);
  });
  return intlResponse;
}

export const config = {
  // Skip internals, API routes, and files with an extension
  matcher: ["/((?!api|_next|_vercel|.*\\..*).*)"],
};
