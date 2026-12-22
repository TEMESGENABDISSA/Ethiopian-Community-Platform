import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { useTranslations } from "next-intl";
import { PageHero } from "@/components/features/PageHero";
import { CityDirectory } from "@/components/features/CityDirectory";
import { WorldExplorer } from "@/components/features/WorldExplorer";
import { Link } from "@/lib/i18n/navigation";
import { buttonVariants } from "@/components/ui/button";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("metadata");
  return { title: t("cities") };
}

export default function CitiesPage() {
  const t = useTranslations("cities");
  return (
    <>
      <PageHero title={t("title")} subtitle={t("subtitle")} />
      <section className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
        <CityDirectory />
        <WorldExplorer />

        <div className="mt-16 rounded-2xl border border-border bg-card p-8 text-center shadow-card">
          <h2 className="text-xl font-semibold text-foreground">
            {t("suggestTitle")}
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">
            {t("suggestSubtitle")}
          </p>
          <Link
            href="/waitlist?intent=suggest-city"
            className={buttonVariants({ className: "mt-5" })}
          >
            {t("suggestCta")}
          </Link>
        </div>
      </section>
    </>
  );
}
