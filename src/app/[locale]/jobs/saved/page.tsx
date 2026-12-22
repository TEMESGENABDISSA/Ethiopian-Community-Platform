import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { PageHero } from "@/components/features/PageHero";
import { JobCard } from "@/components/features/jobs/JobCard";
import { getJobs } from "@/lib/jobs/queries";
import { requireUser } from "@/lib/auth";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("metadata");
  return { title: t("savedJobs") };
}

export default async function SavedJobsPage() {
  const t = await getTranslations("jobs");
  await requireUser("/jobs/saved");
  const { items } = await getJobs({ savedOnly: true, page: 1 });

  return (
    <>
      <PageHero title={t("savedTitle")} subtitle="" />
      <section className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
        {items.length === 0 ? (
          <p className="text-center text-sm text-muted-foreground">{t("savedEmpty")}</p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((job) => (
              <JobCard key={job.id} job={job} />
            ))}
          </div>
        )}
      </section>
    </>
  );
}
