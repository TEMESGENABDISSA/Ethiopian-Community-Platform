import type { Metadata } from "next";
import { PageHero } from "@/components/features/PageHero";
import { CityDirectory } from "@/components/features/CityDirectory";
import { WorldExplorer } from "@/components/features/WorldExplorer";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

export const metadata: Metadata = { title: "Cities" };

export default function CitiesPage() {
  return (
    <>
      <PageHero
        title="Find your city community"
        subtitle="Search cities, filter by region, and join an active community — or get notified when yours launches."
      />
      <section className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
        <CityDirectory />
        <WorldExplorer />

        <div className="mt-16 rounded-2xl border border-border bg-card p-8 text-center shadow-card">
          <h2 className="text-xl font-semibold text-foreground">
            Don&apos;t see your city?
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">
            Suggest your city and help us launch a trusted Habesha community
            where you live.
          </p>
          <Link
            href="/waitlist?intent=suggest-city"
            className={buttonVariants({ className: "mt-5" })}
          >
            Suggest a City
          </Link>
        </div>
      </section>
    </>
  );
}
