import { Link } from "@/lib/i18n/navigation";
import { Emblem } from "@/components/branding/Emblem";
import { Wordmark } from "@/components/branding/Wordmark";
import { siteConfig } from "@/lib/data/site";
import { cn } from "@/lib/utils";

export function Logo({
  className,
  onDark = false,
}: {
  className?: string;
  onDark?: boolean;
}) {
  return (
    <Link
      href="/"
      className={cn("flex items-center gap-2.5", className)}
      aria-label={`${siteConfig.name} home`}
    >
      <Emblem className="h-9 w-9 shrink-0" onDark={onDark} />
      <Wordmark onDark={onDark} />
    </Link>
  );
}
