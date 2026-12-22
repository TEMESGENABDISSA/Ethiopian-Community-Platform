import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { PageHero } from "@/components/features/PageHero";
import { EventForm } from "@/components/features/events/EventForm";
import { requireUser } from "@/lib/auth";
import {
  getEvent,
  getEventCategories,
  getCityOptions,
} from "@/lib/marketplace/queries";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("events");
  return { title: t("editEvent") };
}

export default async function EditEventPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const t = await getTranslations("events");
  await requireUser(`/events/${id}/edit`);
  const event = await getEvent(id);
  if (!event || !event.isOrganizer) notFound();

  const [categories, cities] = await Promise.all([
    getEventCategories(),
    getCityOptions(),
  ]);

  return (
    <>
      <PageHero title={t("editEvent")} />
      <section className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6">
        <EventForm
          categories={categories}
          cities={cities}
          initial={{
            id: event.id,
            title: event.title,
            description: event.description,
            venue: event.venue,
            categoryId: event.categoryId ?? "",
            cityId: event.cityId ?? "",
            startsAt: event.startsAt ?? "",
            endsAt: event.endsAt ?? "",
            isOnline: event.isOnline,
            capacity: event.capacity != null ? String(event.capacity) : "",
            status: event.status,
          }}
        />
      </section>
    </>
  );
}
