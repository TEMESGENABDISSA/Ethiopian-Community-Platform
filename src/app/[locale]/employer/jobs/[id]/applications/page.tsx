import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { Link } from "@/lib/i18n/navigation";
import { PageHero } from "@/components/features/PageHero";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { ApplicationStatusSelect } from "@/components/features/jobs/ApplicationStatusSelect";
import { RecordHireDialog } from "@/components/features/jobs/RecordHireDialog";
import { ViewResumeButton } from "@/components/features/jobs/ViewResumeButton";
import { getJob, getJobApplications } from "@/lib/jobs/queries";
import { requireUser } from "@/lib/auth";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("metadata");
  return { title: t("employer") };
}

export default async function JobApplicationsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await requireUser(`/employer/jobs/${id}/applications`);
  void user;
  const t = await getTranslations("jobs.employer");
  const tj = await getTranslations("jobs");

  const job = await getJob(id);
  if (!job) notFound();
  if (!job.canManage) notFound();

  const applications = await getJobApplications(id);

  return (
    <>
      <PageHero
        title={`${t("applicants")} — ${job.title}`}
        subtitle={job.company.name}
      />
      <section className="mx-auto w-full max-w-4xl px-4 py-10 sm:px-6">
        <Link
          href="/employer"
          className="text-sm font-medium text-primary hover:underline"
        >
          ← {t("backToDashboard")}
        </Link>

        {applications.length === 0 ? (
          <p className="mt-6 text-center text-sm text-muted-foreground">
            {t("noApplicants")}
          </p>
        ) : (
          <ul className="mt-6 space-y-4">
            {applications.map((a) => (
              <li key={a.id}>
                <Card className="p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-semibold text-foreground">
                        {a.candidateName ?? t("candidate")}
                      </p>
                      {a.candidateHeadline && (
                        <p className="text-sm text-muted-foreground">
                          {a.candidateHeadline}
                        </p>
                      )}
                      {a.candidateSkills && a.candidateSkills.length > 0 && (
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {a.candidateSkills.slice(0, 8).map((s) => (
                            <Badge key={s} variant="secondary">
                              {s}
                            </Badge>
                          ))}
                        </div>
                      )}
                      {a.coverNote && (
                        <p className="mt-3 rounded-lg bg-accent/50 p-3 text-sm text-foreground">
                          {t("coverNote")}: {a.coverNote}
                        </p>
                      )}
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      <Badge
                        variant={
                          a.status === "hired"
                            ? "success"
                            : a.status === "rejected" || a.status === "withdrawn"
                              ? "outline"
                              : "default"
                        }
                      >
                        {tj(`appStatus.${a.status}`)}
                      </Badge>
                      <span className="text-xs text-muted-foreground">
                        {new Date(a.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                  <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-border pt-4">
                    <ApplicationStatusSelect
                      applicationId={a.id}
                      current={a.status}
                    />
                    {a.candidateResumePath && (
                      <ViewResumeButton applicationId={a.id} />
                    )}
                    {a.status !== "hired" && a.status !== "withdrawn" && (
                      <RecordHireDialog
                        applicationId={a.id}
                        candidateName={a.candidateName ?? t("candidate")}
                      />
                    )}
                  </div>
                </Card>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
