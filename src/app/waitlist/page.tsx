import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHero } from "@/components/features/PageHero";
import { WaitlistForm } from "@/components/features/WaitlistForm";
import { AppDownloadSection } from "@/components/features/AppDownloadSection";

export const metadata: Metadata = { title: "Waitlist" };

async function WaitlistBody({
  searchParams,
}: {
  searchParams: Promise<{ city?: string; country?: string; intent?: string }>;
}) {
  const params = await searchParams;
  const suggestCity = params.intent === "suggest-city";

  return (
    <>
      <PageHero
        title="Join the Smunicent Waitlist"
        subtitle={
          suggestCity
            ? "Tell us which city community you want to see next."
            : "Get early access updates for the Smunicent app and city communities."
        }
      />
      <section className="mx-auto grid w-full max-w-5xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[1fr_1.3fr] lg:py-16">
        <div>
          <ul className="space-y-4">
            {[
              "City Launches — Get notified when Smunicent launches in your city.",
              "App Updates — Follow Smunicent app updates. Smunicent is available on the App Store and Google Play.",
              "City Interest — Tell us which city community you want to hear about.",
            ].map((text) => (
              <li
                key={text}
                className="rounded-2xl border border-border bg-card p-5 text-sm leading-6 text-muted-foreground shadow-sm"
              >
                {text}
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="text-lg font-semibold text-foreground">
            Early access form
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
