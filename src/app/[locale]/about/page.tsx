import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { useTranslations } from "next-intl";
import { Link } from "@/lib/i18n/navigation";
import { PageHero } from "@/components/features/PageHero";
import { SectionHeading } from "@/components/features/SectionHeading";
import { LeadershipSection } from "@/components/features/LeadershipCard";
import { Quote } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("metadata");
  return { title: t("about") };
}

const builtOnKeys = [
  ["pillar_connection", "pillar_connection_sub"],
  ["pillar_trust", "pillar_trust_sub"],
  ["pillar_opportunity", "pillar_opportunity_sub"],
  ["pillar_belonging", "pillar_belonging_sub"],
] as const;

const stepKeys = ["step1", "step2", "step3"] as const;
const trustKeys = [
  ["trust_moderated", "trust_moderated_desc"],
  ["trust_privacy", "trust_privacy_desc"],
  ["trust_helpful", "trust_helpful_desc"],
] as const;

export default function AboutPage() {
  const t = useTranslations("about");
  return (
    <>
      <PageHero title={t("title")} subtitle={t("subtitle")} />

      <article className="mx-auto w-full max-w-3xl px-4 py-14 sm:px-6">
        <SectionHeading title={t("storyTitle")} align="left" />
        <div className="mt-6 space-y-5 text-[15px] leading-7 text-muted-foreground">
          <p>{t("story_p1")}</p>
          <p>{t("story_p2")}</p>
          <p>{t("story_p3")}</p>
          <p>{t("story_p4")}</p>
        </div>

        <blockquote className="mt-10 rounded-2xl border border-border bg-card p-8 text-center shadow-card">
          <Quote className="mx-auto h-6 w-6 text-primary/60" aria-hidden="true" />
          <p className="mt-3 text-lg font-medium italic text-foreground">
            “{t("quote")}”
          </p>
          <footer className="mt-3 text-sm text-muted-foreground">
            {t("quoteFooter")}
          </footer>
        </blockquote>
      </article>

      <LeadershipSection />

      <section className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
        <SectionHeading
          title={t("buildingTitle")}
          subtitle={t("buildingSubtitle")}
        />
        <div className="mt-12 grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-border bg-card p-8 shadow-card">
            <p className="text-sm font-semibold uppercase tracking-wider text-primary">
              {t("missionLabel")}
            </p>
            <p className="mt-3 text-[15px] leading-7 text-muted-foreground">
              {t("missionText")}
            </p>
          </div>
          <div className="rounded-2xl border border-border bg-card p-8 shadow-card">
            <p className="text-sm font-semibold uppercase tracking-wider text-primary">
              {t("visionLabel")}
            </p>
            <p className="mt-3 text-[15px] leading-7 text-muted-foreground">
              {t("visionText")}
            </p>
          </div>
        </div>

        <h3 className="mt-14 text-center text-lg font-semibold text-foreground">
          {t("builtOn")}
        </h3>
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {builtOnKeys.map(([titleKey, subKey]) => (
            <div
              key={titleKey}
              className="rounded-2xl border border-border bg-card p-6 text-center shadow-card"
            >
              <h4 className="font-semibold text-foreground">
                {t(titleKey)}
              </h4>
              <p className="mt-1 text-sm text-muted-foreground">
                {t(subKey)}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="border-y border-border/60 bg-accent/40">
        <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
          <SectionHeading title={t("stepsTitle")} />
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {stepKeys.map((step) => (
              <div
                key={step}
                className="rounded-2xl border border-border bg-card p-6 shadow-card"
              >
                <h3 className="font-semibold text-foreground">
                  {t(`${step}_title`)}
                </h3>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  {t(`${step}_desc`)}
                </p>
              </div>
            ))}
          </div>
          <div className="mt-10 text-center">
            <Link
              href="/cities"
              className={buttonVariants({ size: "sm" })}
            >
              {t("exploreCities")}
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
        <SectionHeading title={t("trustTitle")} />
        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {trustKeys.map(([titleKey, descKey]) => (
            <div
              key={titleKey}
              className="rounded-2xl border border-border bg-card p-6 shadow-card"
            >
              <h3 className="font-semibold text-foreground">
                {t(titleKey)}
              </h3>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                {t(descKey)}
              </p>
            </div>
          ))}
        </div>
        <div className="mx-auto mt-10 max-w-2xl rounded-2xl border border-border bg-muted/50 p-6 text-sm leading-6 text-muted-foreground">
          <p>{t("trustNote")}</p>
          <p className="mt-3">
            <strong className="text-foreground">{t("noteLabel")}</strong> {t("whatsappNote")}
          </p>
          <Link
            href="/community-guidelines"
            className="mt-3 inline-block font-semibold text-primary hover:underline"
          >
            {t("readGuidelines")} →
          </Link>
        </div>
      </section>
    </>
  );
}
