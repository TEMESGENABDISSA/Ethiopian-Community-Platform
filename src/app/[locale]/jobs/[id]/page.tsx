import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { Link } from "@/lib/i18n/navigation";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import { ApplyButton } from "@/components/features/jobs/ApplyButton";
import { SaveJobButton } from "@/components/features/jobs/SaveJobButton";
import { JobStatusButtons } from "@/components/features/jobs/JobStatusButtons";
import { salaryLabel } from "@/components/features/jobs/JobCard";
import { getJob } from "@/lib/jobs/queries";
import { MapPin, Building2, Calendar } from "lucide-react";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const job = await getJob(id);
  return { title: job?.title ?? "Job" };
}

async function JobBody({ id }: { id: string }) {
  const t = await getTranslations("jobs");
  const job = await getJob(id);
  if (!job) notFound();

  const salary = salaryLabel(job as never, t);
  const open = job.status === "open";

  return (
    <article className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6">
      <Link
        href="/jobs"
        className="text-sm font-medium text-primary hover:underline"
      >
        ← {t("backToJobs")}
      </Link>

      <Card className="mt-4 p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="secondary">{t(`type.${job.type}`)}</Badge>
              <Badge variant="secondary">{t(`workMode.${job.workMode}`)}</Badge>
              <Badge variant={open ? "success" : "outline"}>
                {t(`status.${job.status}`)}
              </Badge>
              {salary && <Badge variant="gold">{salary}</Badge>}
            </div>
            <h1 className="mt-3 text-2xl font-bold text-foreground">{job.title}</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {t("atCompany", { company: job.company.name })}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <SaveJobButton jobId={job.id} initialSaved={job.isSaved} />
            {open &&
              (job.hasApplied ? (
                <Badge variant="success">{t("applied")}</Badge>
              ) : (
                <ApplyButton jobId={job.id} />
              ))}
          </div>
        </div>

        <dl className="mt-6 grid gap-3 text-sm sm:grid-cols-3">
          <div className="flex items-center gap-2 text-muted-foreground">
            <Building2 className="h-4 w-4" />
            <Link
              href={`/companies/${job.company.slug}`}
              className="text-primary hover:underline"
            >
              {job.company.name}
            </Link>
          </div>
          <div className="flex items-center gap-2 text-muted-foreground">
            <MapPin className="h-4 w-4" />
            {job.location || t("remote")}
          </div>
          {job.expiresAt && (
            <div className="flex items-center gap-2 text-muted-foreground">
              <Calendar className="h-4 w-4" />
              {t("expires", { date: new Date(job.expiresAt).toLocaleDateString() })}
            </div>
          )}
        </dl>

        {!open && (
          <p className="mt-4 rounded-lg bg-accent/60 px-4 py-2 text-sm text-muted-foreground">
            {t("closedNotice")}
          </p>
        )}

        <section className="mt-6">
          <h2 className="text-lg font-semibold text-foreground">{t("description")}</h2>
          <p className="mt-2 whitespace-pre-line text-sm leading-6 text-foreground">
            {job.description}
          </p>
        </section>

        {job.requirements && (
          <section className="mt-6">
            <h2 className="text-lg font-semibold text-foreground">{t("requirements")}</h2>
            <p className="mt-2 whitespace-pre-line text-sm leading-6 text-foreground">
              {job.requirements}
            </p>
          </section>
        )}

        {job.company.description && (
          <section className="mt-6 border-t border-border pt-6">
            <h2 className="text-lg font-semibold text-foreground">
              {job.company.name}
            </h2>
            <p className="mt-2 whitespace-pre-line text-sm leading-6 text-muted-foreground">
              {job.company.description}
            </p>
            {job.company.website && (
              <a
                href={job.company.website}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 inline-block text-sm font-medium text-primary hover:underline"
              >
                {job.company.website}
              </a>
            )}
          </section>
        )}

        {job.canManage && (
          <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-border pt-4">
            <JobStatusButtons jobId={job.id} status={job.status} />
            <Link
              href={`/jobs/${job.id}/edit`}
              className={buttonVariants({ variant: "outline", size: "sm" })}
            >
              {t("editJob")}
            </Link>
            <Link
              href={`/employer/jobs/${job.id}/applications`}
              className={buttonVariants({ variant: "outline", size: "sm" })}
            >
              {t("employer.applicants")}
            </Link>
          </div>
        )}
      </Card>
    </article>
  );
}

export default async function JobPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <Suspense
      fallback={<div className="h-64 animate-pulse bg-accent/40" aria-hidden="true" />}
    >
      <JobBody id={id} />
    </Suspense>
  );
}
