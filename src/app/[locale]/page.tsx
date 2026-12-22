import { Link } from "@/lib/i18n/navigation";
import { useTranslations } from "next-intl";
import { HeroSection } from "@/components/features/HeroSection";
import { CityGrid } from "@/components/features/CityGrid";
import {
  CommunitySection,
  MissionSection,
} from "@/components/features/CommunitySection";
import { LeadershipSection } from "@/components/features/LeadershipCard";
import { TestimonialsSection } from "@/components/features/TestimonialCard";
import { AppDownloadSection } from "@/components/features/AppDownloadSection";
import { SectionHeading } from "@/components/features/SectionHeading";
import { cities, featuredCitySlugs } from "@/lib/data/cities";

const featuredCities = featuredCitySlugs
  .map((slug) => cities.find((c) => c.slug === slug))
  .filter((c): c is NonNullable<typeof c> => Boolean(c));

export default function Home() {
  const t = useTranslations("home");
  const tc = useTranslations("common");
  return (
    <>
      <HeroSection />

      <section className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
        <SectionHeading
          eyebrow={t("citiesEyebrow")}
          title={t("citiesTitle")}
          subtitle={t("citiesSubtitle")}
        />
        <div className="mt-8 flex justify-center gap-2">
          {[t("filterActive"), t("filterComingSoon")].map((label, i) => (
            <span
              key={label}
              className={
                i === 0
                  ? "rounded-full bg-primary px-4 py-1.5 text-sm font-semibold text-primary-foreground"
                  : "rounded-full border border-border bg-card px-4 py-1.5 text-sm font-medium text-muted-foreground"
              }
            >
              {label}
            </span>
          ))}
        </div>
        <CityGrid items={featuredCities} className="mt-10" />
        <div className="mt-10 text-center">
          <Link
            href="/cities"
            className="text-sm font-semibold text-primary hover:underline"
          >
            {tc("viewAllCities")} →
          </Link>
        </div>
      </section>

      <CommunitySection />
      <MissionSection />
      <LeadershipSection />
      <TestimonialsSection />
      <AppDownloadSection />
    </>
  );
}
