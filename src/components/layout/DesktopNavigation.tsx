import { Link } from "@/lib/i18n/navigation";
import { getTranslations } from "next-intl/server";
import { mainNav } from "@/lib/data/site";

export async function DesktopNavigation({
  className,
}: {
  className?: string;
}) {
  const t = await getTranslations("nav");
  return (
    <nav aria-label="Primary" className={className}>
      <ul className="flex items-center gap-0.5">
        {mainNav.map((item) => (
          <li key={item.href}>
            <Link
              href={item.href}
              className="rounded-lg px-2.5 py-2 text-[13px] font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
            >
              {t(item.key)}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
