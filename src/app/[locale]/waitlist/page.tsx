import type { Metadata } from "next";
import { Suspense } from "react";
import { getTranslations } from "next-intl/server";
import { PageHero } from "@/components/features/PageHero";
import { WaitlistForm } from "@/components/features/WaitlistForm";
import { AppDownloadSection } from "@/components/features/AppDownloadSection";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("metadata");
  return { title: t("waitlist") };
}

async function WaitlistBody({
  searchParams,
}: {
  searchParams: Promise<{ city?: string; country?: string; intent?: string }>;
}) {
  const t = await getTranslations("waitlist");
  const params = await searchParams;
  const suggestCity = params.intent === "suggest-city";
  const benefits = ["benefit1", "benefit2", "benefit3"] as const;

  return (
    <>
      <PageHero
        title={t("title")}
        subtitle={suggestCity ? t("subtitleSuggest") : t("subtitle")}
      />
      <section className="mx-auto grid w-full max-w-5xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[1fr_1.3fr] lg:py-16">
        <div>
          <ul className="space-y-4">
            {benefits.map((key) => (
              <li
                key={key}
                className="rounded-2xl border border-border bg-card p-5 text-sm leading-6 text-muted-foreground shadow-card"
              >
                {t(key)}
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="text-lg font-semibold text-foreground">
            {t("formTitle")}
          </h2>
          <div className="mt-5">
            <WaitlistForm
              defaultCity={params.city}
              defaultCountry={params.country}
            />
          </div>
        </div>
      </section>
    </>
  );
}

export default function WaitlistPage({
  searchParams,
}: {
  searchParams: Promise<{ city?: string; country?: string; intent?: string }>;
}) {
  return (
    <>
      <Suspense
        fallback={
          <div className="h-64 animate-pulse bg-accent/40" aria-hidden="true" />
        }
      >
        <WaitlistBody searchParams={searchParams} />
      </Suspense>
      <AppDownloadSection />
    </>
  );
}
