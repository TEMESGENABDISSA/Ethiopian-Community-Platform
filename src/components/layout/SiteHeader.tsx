import Link from "next/link";
import { Logo } from "@/components/branding/Logo";
import { buttonVariants } from "@/components/ui/button";
import { DesktopNavigation } from "@/components/layout/DesktopNavigation";
import { MobileNavigation } from "@/components/layout/MobileNavigation";
import { siteConfig } from "@/lib/data/site";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-50 border-b border-border/60 bg-background/80 backdrop-blur">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-4 sm:px-6">
        <Logo />
        <DesktopNavigation className="hidden md:block" />
        <div className="flex items-center gap-2">
          <Link
            href="/cities"
            className={buttonVariants({ size: "sm", className: "hidden sm:inline-flex" })}
          >
            Join Your City
          </Link>
          <MobileNavigation />
        </div>
      </div>
      <p className="sr-only">{siteConfig.tagline}</p>
    </header>
  );
}
