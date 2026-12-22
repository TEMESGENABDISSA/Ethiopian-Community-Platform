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
    <Card className="group flex flex-col overflow-hidden p-0 transition-all duration-300 hover:-translate-y-1 hover:shadow-raised">
      <div className="relative">
        <CityArtwork
          name={city.name}
          className="h-40 w-full rounded-none transition-transform duration-500 group-hover:scale-[1.03]"
        />
        <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/45 to-transparent" />
        <Badge
          variant={active ? "success" : "secondary"}
          className="absolute left-3 top-3 shadow-sm backdrop-blur"
        >
          {active ? t("activeBadge") : t("comingSoonBadge")}
        </Badge>
        <h3 className="absolute bottom-3 left-4 text-xl font-bold text-white drop-shadow">
          {city.name}
        </h3>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <p className="text-sm text-muted-foreground">{city.country}</p>
        <p className="mt-1 text-sm text-muted-foreground">
          {active && city.members
            ? t("approxMembers", { count: city.members })
            : t("comingSoon")}
        </p>
        <div className="mt-4 pt-1">
          {active ? (
            <Link
              href={actionHref}
              className={cn(buttonVariants({ size: "sm" }), "w-full")}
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
