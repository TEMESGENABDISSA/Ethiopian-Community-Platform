import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { getLocale } from "next-intl/server";
import { Link } from "@/lib/i18n/navigation";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import { RegisterButton } from "@/components/features/events/RegisterButton";
import { EventManageButtons } from "@/components/features/events/EventManageButtons";
import { AttendeeManager } from "@/components/features/events/AttendeeManager";
import { formatEventDate } from "@/components/features/events/EventCard";
import {
  getEvent,
  getEventAttendees,
} from "@/lib/marketplace/queries";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("events");
  return { title: t("title") };
}

export default async function EventDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const t = await getTranslations("events");
  const locale = await getLocale();
  const event = await getEvent(id);
  if (!event) notFound();

  const attendees = event.isOrganizer ? await getEventAttendees(id) : [];
  const starts = formatEventDate(event.startsAt, locale);
  const ends = formatEventDate(event.endsAt, locale);
  const spotsLeft =
    event.capacity != null ? event.capacity - event.registeredCount : null;

  return (
    <section className="mx-auto w-full max-w-4xl px-4 py-10 sm:px-6">
      <Link
        href="/events"
        className="text-sm text-primary hover:underline"
      >
        ← {t("backToEvents")}
      </Link>

      {event.coverUrl && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={event.coverUrl}
          alt={event.title}
          className="mt-4 h-64 w-full rounded-xl object-cover sm:h-80"
        />
      )}

      <div className="mt-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground sm:text-3xl">
            {event.title}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {event.categoryName}
            {event.cityName ? ` · ${event.cityName}` : ""}
            {event.organizerName
              ? ` · ${t("byOrganizer", { name: event.organizerName })}`
              : ""}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {event.status !== "published" && (
            <Badge variant="secondary">{t(`status.${event.status}`)}</Badge>
          )}
          {event.isOrganizer ? (
            <>
              <Link
                href={`/events/${event.id}/edit`}
                className={buttonVariants({ variant: "outline", size: "sm" })}
              >
                {t("editEvent")}
              </Link>
              <EventManageButtons eventId={event.id} status={event.status} />
            </>
          ) : event.status === "published" ? (
            <RegisterButton
              eventId={event.id}
              initialStatus={event.viewerRegistration}
            />
          ) : null}
        </div>
      </div>

      <Card className="mt-6 space-y-4 p-6">
        <dl className="grid gap-3 text-sm sm:grid-cols-2">
          {starts && (
            <div>
              <dt className="font-medium text-muted-foreground">
                {t("dateTime")}
              </dt>
              <dd className="text-foreground">
                {t("startsAt", { date: starts })}
                {ends ? ` — ${t("endsAt", { date: ends })}` : ""}
              </dd>
            </div>
          )}
          <div>
            <dt className="font-medium text-muted-foreground">{t("venue")}</dt>
            <dd className="text-foreground">
              {event.isOnline ? t("online") : event.venue || "—"}
            </dd>
          </div>
          {event.capacity != null && (
            <div>
              <dt className="font-medium text-muted-foreground">
                {t("capacity")}
              </dt>
              <dd className="text-foreground">
                {t("attendees", { count: event.registeredCount })}
                {spotsLeft != null &&
                  (spotsLeft > 0
                    ? ` · ${t("spotsLeft", { count: spotsLeft })}`
                    : ` · ${t("soldOut")}`)}
              </dd>
            </div>
          )}
        </dl>
        <div className="whitespace-pre-line text-sm leading-relaxed text-foreground">
          {event.description}
        </div>
      </Card>

      {event.isOrganizer && (
        <Card className="mt-6 p-6">
          <h2 className="text-lg font-semibold text-foreground">
            {t("manageAttendees")} ({event.registeredCount})
          </h2>
          <div className="mt-4">
            <AttendeeManager eventId={event.id} attendees={attendees} />
          </div>
        </Card>
      )}
    </section>
  );
}
