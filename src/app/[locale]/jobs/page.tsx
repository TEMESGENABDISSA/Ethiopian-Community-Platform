import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { PageHero } from "@/components/features/PageHero";
import { JobCard } from "@/components/features/jobs/JobCard";
import { Pagination } from "@/components/features/community/Pagination";
import { Input, Select } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { getJobs, JOBS_PAGE_SIZE } from "@/lib/jobs/queries";
import { JOB_TYPES, WORK_MODES } from "@/lib/jobs/types";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("metadata");
  return { title: t("jobs") };
}

type SearchParams = Promise<{
  q?: string;
  type?: string;
  mode?: string;
  saved?: string;
  page?: string;
}>;

async function JobsBody({ searchParams }: { searchParams: SearchParams }) {
  const t = await getTranslations("jobs");
  const sp = await searchParams;
  const page = Math.max(1, parseInt(sp.page ?? "1", 10) || 1);

  const { items, total } = await getJobs({
    q: sp.q,
    type: sp.type,
    workMode: sp.mode,
    savedOnly: sp.saved === "1",
    page,
  });

  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
      <form method="get" className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <div className="flex-1">
          <label htmlFor="jq" className="mb-1 block text-sm font-medium text-foreground">
            {t("search")}
          </label>
          <Input
            id="jq"
            name="q"
            defaultValue={sp.q ?? ""}
            placeholder={t("searchPlaceholder")}
          />
        </div>
        <div>
          <label htmlFor="jt" className="mb-1 block text-sm font-medium text-foreground">
            {t("allTypes")}
          </label>
          <Select id="jt" name="type" defaultValue={sp.type ?? ""}>
            <option value="">{t("allTypes")}</option>
            {JOB_TYPES.map((j) => (
              <option key={j} value={j}>
                {t(`type.${j}`)}
              </option>
            ))}
          </Select>
        </div>
        <div>
          <label htmlFor="jm" className="mb-1 block text-sm font-medium text-foreground">
            {t("allModes")}
          </label>
          <Select id="jm" name="mode" defaultValue={sp.mode ?? ""}>
            <option value="">{t("allModes")}</option>
            {WORK_MODES.map((m) => (
              <option key={m} value={m}>
                {t(`workMode.${m}`)}
              </option>
            ))}
          </Select>
        </div>
        <input type="hidden" name="saved" value={sp.saved ?? ""} />
        <Button type="submit">{t("search")}</Button>
      </form>

      {items.length === 0 ? (
        <p className="mt-10 text-center text-sm text-muted-foreground">
          {sp.saved === "1" ? t("savedEmpty") : t("empty")}
        </p>
      ) : (
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((job) => (
            <JobCard key={job.id} job={job} />
          ))}
        </div>
      )}

      <Pagination
        page={page}
        total={total}
        pageSize={JOBS_PAGE_SIZE}
        basePath="/jobs"
        params={{ q: sp.q, type: sp.type, mode: sp.mode, saved: sp.saved }}
      />
    </section>
  );
}

export default async function JobsPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const t = await getTranslations("jobs");
  return (
    <>
      <PageHero title={t("title")} subtitle={t("subtitle")} />
      <Suspense
        fallback={<div className="h-64 animate-pulse bg-accent/40" aria-hidden="true" />}
      >
        <JobsBody searchParams={searchParams} />
      </Suspense>
    </>
  );
}
