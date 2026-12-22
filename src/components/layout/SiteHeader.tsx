import { Link } from "@/lib/i18n/navigation";
import { Logo } from "@/components/branding/Logo";
import { buttonVariants } from "@/components/ui/button";
import { DesktopNavigation } from "@/components/layout/DesktopNavigation";
import { MobileNavigation } from "@/components/layout/MobileNavigation";
import { LocaleSwitcher } from "@/components/layout/LocaleSwitcher";
import { getTranslations } from "next-intl/server";
import { getUser } from "@/lib/auth";
import { getUnreadNotificationCount } from "@/lib/messages/queries";
import { createClient } from "@/lib/supabase/server";
import { Bell, MessageSquare, User } from "lucide-react";

export async function SiteHeader() {
  const t = await getTranslations("common");
  const user = await getUser();
  const unread = user
    ? await getUnreadNotificationCount(await createClient())
    : 0;
  return (
    <header className="sticky top-0 z-50 border-b border-border/60 bg-background/80 backdrop-blur">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-2 px-4 sm:px-6">
        <Logo />
        <DesktopNavigation className="hidden md:block" />
        <div className="flex items-center gap-2">
          <LocaleSwitcher />
          {user && (
            <>
              <Link
                href="/messages"
                className={buttonVariants({
                  variant: "ghost",
                  size: "sm",
                  className: "max-sm:hidden",
                })}
                aria-label="Messages"
              >
                <MessageSquare className="h-4 w-4" />
              </Link>
              <Link
                href="/notifications"
                className={buttonVariants({
                  variant: "ghost",
                  size: "sm",
                  className: "relative max-sm:hidden",
                })}
                aria-label="Notifications"
              >
                <Bell className="h-4 w-4" />
                {unread > 0 && (
                  <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-primary-foreground">
                    {unread > 9 ? "9+" : unread}
                  </span>
                )}
              </Link>
            </>
          )}
          <Link
            href={user ? "/account" : "/login"}
            className={buttonVariants({
              variant: user ? "outline" : "default",
              size: "sm",
              className: "max-sm:hidden",
            })}
            aria-label={user ? t("account") : t("signIn")}
          >
            <User className="h-4 w-4" />
            <span className="sr-only sm:not-sr-only">{user ? t("account") : t("signIn")}</span>
          </Link>
          <Link
            href="/cities"
            className={buttonVariants({ size: "sm", className: "max-md:hidden" })}
          >
            {t("joinYourCity")}
          </Link>
          <MobileNavigation isAuthenticated={Boolean(user)} />
        </div>
      </div>
      <p className="sr-only">{t("tagline")}</p>
    </header>
  );
}
