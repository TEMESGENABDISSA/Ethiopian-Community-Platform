"use client";

import { useState } from "react";
import { Link } from "@/lib/i18n/navigation";
import { useTranslations } from "next-intl";
import { Menu, User, X } from "lucide-react";
import { Dialog } from "@/components/ui/dialog";
import { mainNav, moreNav } from "@/lib/data/site";
import { buttonVariants } from "@/components/ui/button";
import { LocaleSwitcher } from "@/components/layout/LocaleSwitcher";

export function MobileNavigation({ isAuthenticated = false }: { isAuthenticated?: boolean }) {
  const [open, setOpen] = useState(false);
  const tNav = useTranslations("nav");
  const tCommon = useTranslations("common");
  const tSwitcher = useTranslations("localeSwitcher");

  return (
    <div className="xl:hidden">
      <button
        type="button"
        aria-expanded={open}
        aria-label={open ? tCommon("closeMenu") : tCommon("openMenu")}
        onClick={() => setOpen((v) => !v)}
        className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-foreground transition-colors hover:bg-accent"
      >
        {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
      </button>
      <Dialog open={open} onOpenChange={setOpen} label={tSwitcher("label")}>
        <div className="flex items-center justify-between border-b border-border px-4 py-3">
          <span className="text-sm font-semibold text-foreground">
            {tCommon("menu")}
          </span>
          <button
            type="button"
            aria-label={tCommon("closeMenu")}
            onClick={() => setOpen(false)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-foreground hover:bg-accent"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <nav aria-label="Mobile">
          <ul className="space-y-1 px-4 py-5">
            {[...mainNav, ...moreNav].map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className="block rounded-lg px-3 py-2.5 text-base font-medium text-foreground transition-colors hover:bg-accent"
                >
                  {tNav(item.key)}
                </Link>
              </li>
            ))}
            {isAuthenticated && (
              <>
                <li>
                  <Link
                    href="/messages"
                    onClick={() => setOpen(false)}
                    className="block rounded-lg px-3 py-2.5 text-base font-medium text-foreground transition-colors hover:bg-accent"
                  >
                    {tNav("messages")}
                  </Link>
                </li>
                <li>
                  <Link
                    href="/notifications"
                    onClick={() => setOpen(false)}
                    className="block rounded-lg px-3 py-2.5 text-base font-medium text-foreground transition-colors hover:bg-accent"
                  >
                    {tNav("notifications")}
                  </Link>
                </li>
              </>
            )}
            <li className="flex items-center gap-3 px-3 pt-3">
              <LocaleSwitcher className="flex-1" />
            </li>
            <li className="pt-3">
              <Link
                href={isAuthenticated ? "/account" : "/login"}
                onClick={() => setOpen(false)}
                className={buttonVariants({
                  variant: isAuthenticated ? "outline" : "default",
                  size: "lg",
                  className: "w-full",
                })}
              >
                <User className="h-4 w-4" />
                {isAuthenticated ? tCommon("account") : tCommon("signIn")}
              </Link>
            </li>
            <li className="pt-3">
              <Link
                href="/cities"
                onClick={() => setOpen(false)}
                className={buttonVariants({ size: "lg", className: "w-full" })}
              >
                {tCommon("joinYourCity")}
              </Link>
            </li>
          </ul>
          <p className="px-4 pb-5 text-xs text-muted-foreground">
            {tCommon("tagline")}
          </p>
        </nav>
      </Dialog>
    </div>
  );
}
