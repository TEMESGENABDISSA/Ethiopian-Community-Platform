import Link from "next/link";
import { siteConfig } from "@/lib/data/site";
import { cn } from "@/lib/utils";

export function Logo({ className }: { className?: string }) {
  return (
    <Link
      href="/"
      className={cn(
        "font-display text-lg tracking-wide text-foreground",
        className,
      )}
      aria-label={`${siteConfig.name} home`}
    >
      {siteConfig.name.toUpperCase()}
    </Link>
  );
}
