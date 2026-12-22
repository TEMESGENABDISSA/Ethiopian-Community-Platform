import { Link } from "@/lib/i18n/navigation";
import { useTranslations } from "next-intl";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import type { Job } from "@/lib/jobs/queries";
import { SaveJobButton } from "./SaveJobButton";
import { ApplyButton } from "./ApplyButton";

export function salaryLabel(job: Job, t: (k: string, v?: Record<string, string | number>) => string) {
  if (job.salaryMin && job.salaryMax) {
    return t("salaryRange", { min: job.salaryMin, max: job.salaryMax, currency: job.salaryCurrency });
  }
  if (job.salaryMin) return t("salaryFrom", { min: job.salaryMin, currency: job.salaryCurrency });
  if (job.salaryMax) return t("salaryUpTo", { max: job.salaryMax, currency: job.salaryCurrency });
  return null;
}

export function JobCard({ job }: { job: Job }) {
  const t = useTranslations("jobs");
  const salary = salaryLabel(job, t);

  return (
    <Card className="flex flex-col p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <Link
            href={`/jobs/${job.id}`}
            className="text-base font-semibold text-foreground hover:text-primary"
          >
            {job.title}
          </Link>
          <p className="mt-0.5 text-sm text-muted-foreground">
            {t("atCompany", { company: job.companyName })}
          </p>
        </div>
        <SaveJobButton jobId={job.id} initialSaved={job.isSaved} />
      </div>

      <div className="mt-3 flex flex-wrap gap-1.5">
        <Badge variant="secondary">{t(`type.${job.type}`)}</Badge>
        <Badge variant="secondary">{t(`workMode.${job.workMode}`)}</Badge>
        {salary && <Badge variant="gold">{salary}</Badge>}
      </div>

      <p className="mt-3 line-clamp-2 text-sm text-muted-foreground">
        {job.description}
      </p>

      <div className="mt-auto flex items-center justify-between pt-4">
        <span className="text-xs text-muted-foreground">
          {job.location || t("remote")}
        </span>
        <div className="flex items-center gap-2">
          {job.hasApplied ? (
            <Badge variant="success">{t("applied")}</Badge>
          ) : (
            <ApplyButton jobId={job.id} />
          )}
          <Link
            href={`/jobs/${job.id}`}
            className={buttonVariants({ variant: "outline", size: "sm" })}
          >
            {t("viewJob")}
          </Link>
        </div>
      </div>
    </Card>
  );
}
