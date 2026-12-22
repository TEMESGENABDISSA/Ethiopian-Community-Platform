import createMiddleware from "next-intl/middleware";
import { routing } from "@/lib/i18n/routing";
import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

const intlMiddleware = createMiddleware(routing);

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

  // Protected routes: redirect unauthenticated users to login.
  const { pathname } = request.nextUrl;
  const isProtected =
    pathname === "/account" || /^\/(am|en)\/account/.test(pathname);
  if (isProtected && !user) {
    const localePrefix = pathname.startsWith("/am") ? "/am" : "";
    const loginUrl = new URL(`${localePrefix}/login`, request.url);
    loginUrl.searchParams.set("next", "/account");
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
