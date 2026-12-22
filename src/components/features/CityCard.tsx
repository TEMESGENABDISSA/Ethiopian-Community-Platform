import { Link } from "@/lib/i18n/navigation";
import { ArrowRight } from "lucide-react";
import { CityArtwork } from "@/components/features/CityArtwork";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { joinHref, waitlistHref, type City } from "@/lib/data/cities";
import { cn } from "@/lib/utils";
import { useTranslations } from "next-intl";

export function CityCard({ city }: { city: City }) {
  const t = useTranslations("cities");
  const active = city.status === "active";
  const actionHref = active ? joinHref(city) : waitlistHref(city);

  return (
    <Card className="group flex flex-col overflow-hidden p-0 transition-shadow hover:shadow-raised">
      <CityArtwork name={city.name} className="h-36 w-full rounded-none" />
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="text-lg font-semibold text-foreground">
              {city.name}
            </h3>
            <p className="mt-0.5 text-sm text-muted-foreground">
              {city.country}
            </p>
          </div>
          <Badge variant={active ? "success" : "secondary"}>
            {active ? t("activeBadge") : t("comingSoonBadge")}
          </Badge>
        </div>
        <p className="mt-3 text-sm text-muted-foreground">
          {active && city.members
            ? t("approxMembers", { count: city.members })
            : t("comingSoon")}
        </p>
        <div className="mt-4 pt-1">
          {active ? (
            <Link
              href={actionHref}
              className={cn(
                buttonVariants({ size: "sm" }),
                "w-full",
              )}
            >
              {t("join")}
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
          ) : (
            <Link
              href={actionHref}
              className={cn(buttonVariants({ variant: "secondary", size: "sm" }), "w-full")}
            >
              {t("joinWaitlist")}
            </Link>
          )}
        </div>
      </div>
    </Card>
  );
}
