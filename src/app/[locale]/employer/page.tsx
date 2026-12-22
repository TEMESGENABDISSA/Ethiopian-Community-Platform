import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Link } from "@/lib/i18n/navigation";
import { PageHero } from "@/components/features/PageHero";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { CompanyForm } from "@/components/features/jobs/CompanyForm";
import { requireUser } from "@/lib/auth";
import { getMyCompanies, getCompanyJobs } from "@/lib/jobs/queries";
import { createClient } from "@/lib/supabase/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("metadata");
  return { title: t("employer") };
}

export default async function EmployerPage() {
  const user = await requireUser("/employer");
  const t = await getTranslations("jobs.employer");
  const tj = await getTranslations("jobs");
  const companies = await getMyCompanies(user.id);

  const jobsByCompany = await Promise.all(
    companies.map(async (c) => ({
      company: c,
      jobs: await getCompanyJobs(c.id),
    })),
  );

  const supabase = await createClient();
  const allJobIds = jobsByCompany.flatMap((j) => j.jobs.map((x) => x.id));
  const appCounts = new Map<string, number>();
  if (allJobIds.length) {
    const { data: counts } = await supabase
      .from("job_applications")
      .select("job_id")
      .in("job_id", allJobIds)
      .neq("status", "withdrawn");
    for (const r of counts ?? []) {
      const jid = r.job_id as string;
      appCounts.set(jid, (appCounts.get(jid) ?? 0) + 1);
    }
  }

  return (
    <>
      <PageHero title={t("title")} subtitle={t("subtitle")} />
      <section className="mx-auto grid w-full max-w-6xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[1fr_380px]">
        <div className="space-y-8">
          {companies.length === 0 ? (
            <Card className="p-6 text-center">
              <p className="text-sm text-muted-foreground">{t("noCompanies")}</p>
            </Card>
          ) : (
            jobsByCompany.map(({ company, jobs }) => (
              <div key={company.id}>
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-semibold text-foreground">
                    {company.name}
                  </h2>
                  <Badge variant="secondary">{company.myRole}</Badge>
                </div>
                {jobs.length === 0 ? (
                  <p className="mt-3 text-sm text-muted-foreground">{t("noJobs")}</p>
                ) : (
                  <ul className="mt-3 space-y-3">
                    {jobs.map((job) => (
                      <li key={job.id}>
                        <Card className="flex flex-wrap items-center justify-between gap-3 p-4">
                          <div>
                            <Link
                              href={`/jobs/${job.id}`}
                              className="font-medium text-foreground hover:text-primary"
                            >
                              {job.title}
                            </Link>
                            <p className="text-xs text-muted-foreground">
                              {tj(`type.${job.type}`)} · {tj(`workMode.${job.workMode}`)} ·{" "}
                              {tj(`status.${job.status}`)}
                            </p>
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge variant="default">
                              {t("applications", { count: appCounts.get(job.id) ?? 0 })}
                            </Badge>
                            <Link
                              href={`/employer/jobs/${job.id}/applications`}
                              className={buttonVariants({ variant: "outline", size: "sm" })}
                            >
                              {t("applicants")}
                            </Link>
                            <Link
                              href={`/jobs/${job.id}/edit`}
                              className={buttonVariants({ variant: "ghost", size: "sm" })}
                            >
                              {tj("editJob")}
                            </Link>
                            <Link
                              href={`/jobs/new`}
                              className={buttonVariants({ size: "sm" })}
                            >
                              {t("postJob")}
                            </Link>
                          </div>
                        </Card>
                      </li>
                    ))}
                  </ul>
                )}
                {jobs.length === 0 && (
                  <Link
                    href="/jobs/new"
                    className={buttonVariants({ size: "sm", className: "mt-3" })}
                  >
                    {t("postJob")}
                  </Link>
                )}
              </div>
            ))
          )}
        </div>
        <aside>
          <CompanyForm />
        </aside>
      </section>
    </>
  );
}
