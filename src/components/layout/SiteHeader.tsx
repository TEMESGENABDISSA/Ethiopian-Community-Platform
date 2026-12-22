import Link from "next/link";
import { Logo } from "@/components/branding/Logo";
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
            className="hidden min-h-10 items-center justify-center rounded-xl bg-[linear-gradient(135deg,#5EC8F8_0%,#2563EB_55%,#123FD8_100%)] px-5 text-sm font-bold text-white shadow-[0_10px_22px_rgba(37,99,235,0.28)] transition-all duration-200 hover:-translate-y-px hover:shadow-[0_14px_30px_rgba(37,99,235,0.34)] sm:inline-flex"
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
