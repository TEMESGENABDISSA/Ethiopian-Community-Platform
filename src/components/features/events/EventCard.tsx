import { Link } from "@/lib/i18n/navigation";
import { useLocale, useTranslations } from "next-intl";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import type { EventItem } from "@/lib/marketplace/queries";
import { RegisterButton } from "./RegisterButton";

export function formatEventDate(iso: string | null, locale: string) {
  if (!iso) return null;
  return new Intl.DateTimeFormat(locale === "am" ? "am-ET" : "en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(iso));
}

export function EventCard({ event }: { event: EventItem }) {
  const t = useTranslations("events");
  const locale = useLocale();
  const when = formatEventDate(event.startsAt, locale);
  const spotsLeft =
    event.capacity != null ? event.capacity - event.registeredCount : null;

  return (
    <Card className="flex flex-col overflow-hidden p-0">
      {event.coverUrl && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={event.coverUrl}
          alt={event.title}
          className="h-40 w-full object-cover"
        />
      )}
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <Link
              href={`/events/${event.id}`}
              className="text-base font-semibold text-foreground hover:text-primary"
            >
              {event.title}
            </Link>
            <p className="mt-0.5 text-sm text-muted-foreground">
              {event.categoryName}
              {event.cityName ? ` · ${event.cityName}` : ""}
            </p>
          </div>
          {event.status !== "published" && (
            <Badge variant="secondary">{t(`status.${event.status}`)}</Badge>
          )}
        </div>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {when && <Badge variant="gold">{when}</Badge>}
          {event.isOnline ? (
            <Badge variant="secondary">{t("online")}</Badge>
          ) : (
            event.venue && <Badge variant="secondary">{event.venue}</Badge>
          )}
        </div>

        <p className="mt-3 line-clamp-2 text-sm text-muted-foreground">
          {event.description}
        </p>

        <div className="mt-auto flex items-center justify-between pt-4">
          <span className="text-xs text-muted-foreground">
            {event.registeredCount > 0
              ? t("attendees", { count: event.registeredCount })
              : null}
            {spotsLeft != null &&
              (spotsLeft > 0
                ? ` · ${t("spotsLeft", { count: spotsLeft })}`
                : ` · ${t("soldOut")}`)}
          </span>
          <div className="flex items-center gap-2">
            {event.viewerRegistered ? (
              <Badge variant="success">
                {event.viewerRegistration === "waitlisted"
                  ? t("waitlisted")
                  : t("registered")}
              </Badge>
            ) : (
              <RegisterButton
                eventId={event.id}
                initialStatus={event.viewerRegistration}
              />
            )}
            <Link
              href={`/events/${event.id}`}
              className={buttonVariants({ variant: "outline", size: "sm" })}
            >
              {t("viewDetails")}
            </Link>
          </div>
        </div>
      </div>
    </Card>
  );
}
