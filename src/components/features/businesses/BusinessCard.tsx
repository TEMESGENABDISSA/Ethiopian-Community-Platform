import { Link } from "@/lib/i18n/navigation";
import { useTranslations } from "next-intl";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import type { Business } from "@/lib/marketplace/queries";

export function BusinessCard({ business }: { business: Business }) {
  const t = useTranslations("businesses");

  return (
    <Link href={`/businesses/${business.slug}`} className="block">
      <Card className="flex h-full flex-col overflow-hidden p-0 transition-shadow hover:shadow-raised">
        {business.coverUrl && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={business.coverUrl}
            alt=""
            className="h-28 w-full object-cover"
          />
        )}
        <div className="flex flex-1 flex-col p-5">
          <div className="flex items-center gap-3">
            {business.logoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={business.logoUrl}
                alt=""
                className="h-10 w-10 rounded-full object-cover"
              />
            ) : (
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-sm font-bold text-primary">
                {business.name.charAt(0).toUpperCase()}
              </span>
            )}
            <div className="min-w-0">
              <p className="truncate font-semibold text-foreground">
                {business.name}
              </p>
              <p className="text-xs text-muted-foreground">
                {business.categoryName}
                {business.cityName ? ` · ${business.cityName}` : ""}
              </p>
            </div>
          </div>
          <p className="mt-3 line-clamp-2 text-sm text-muted-foreground">
            {business.description}
          </p>
          <div className="mt-auto pt-4">
            <Badge
              variant={business.status === "active" ? "success" : "secondary"}
            >
              {t(`status.${business.status}`)}
            </Badge>
          </div>
        </div>
      </Card>
    </Link>
  );
}
