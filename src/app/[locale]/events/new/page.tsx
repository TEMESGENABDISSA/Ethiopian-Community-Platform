import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { PageHero } from "@/components/features/PageHero";
import { EventForm } from "@/components/features/events/EventForm";
import { requireUser } from "@/lib/auth";
import { getEventCategories, getCityOptions } from "@/lib/marketplace/queries";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("events");
  return { title: t("newEvent") };
}

export default async function NewEventPage() {
  const t = await getTranslations("events");
  await requireUser("/events/new");

  const [categories, cities] = await Promise.all([
    getEventCategories(),
    getCityOptions(),
  ]);

  return (
    <>
      <PageHero title={t("newEvent")} />
      <section className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6">
        <EventForm categories={categories} cities={cities} />
      </section>
    </>
  );
}
