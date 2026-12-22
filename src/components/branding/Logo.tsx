import Link from "next/link";
import { Emblem } from "@/components/branding/Emblem";
import { Wordmark } from "@/components/branding/Wordmark";
import { siteConfig } from "@/lib/data/site";
import { cn } from "@/lib/utils";

export function Logo({ className }: { className?: string }) {
  return (
    <Link
      href="/"
      className={cn("flex items-center gap-2.5", className)}
      aria-label={`${siteConfig.name} home`}
    >
      <Emblem className="h-9 w-9 shrink-0" />
      <Wordmark />
    </Link>
  );
}
