import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { Link } from "@/lib/i18n/navigation";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import { JobCard } from "@/components/features/jobs/JobCard";
import { getCompanyBySlug, getCompanyJobs, getJobs } from "@/lib/jobs/queries";
import { JOBS_PAGE_SIZE } from "@/lib/jobs/queries";
import { Globe } from "lucide-react";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const company = await getCompanyBySlug(slug);
  return { title: company?.name ?? "Company" };
}

export default async function CompanyPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const t = await getTranslations("jobs");
  const company = await getCompanyBySlug(slug);
  if (!company) notFound();

  const jobRows = await getCompanyJobs(company.id);
  // fetch full job cards for open listings
  const { items: openJobs } = await getJobs({ page: 1 });
  const openIds = new Set(jobRows.filter((j) => j.status === "open").map((j) => j.id));
  const cards = openJobs.filter((j) => openIds.has(j.id));
  void JOBS_PAGE_SIZE;

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6">
      <Card className="p-6">
        <div className="flex flex-wrap items-center gap-4">
          {company.logoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={company.logoUrl} alt="" className="h-14 w-14 rounded-xl object-cover" />
          ) : (
            <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-primary/10 text-xl font-bold text-primary">
              {company.name.charAt(0)}
            </div>
          )}
          <div>
            <h1 className="text-2xl font-bold text-foreground">{company.name}</h1>
            <div className="mt-1 flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
              {company.website && (
                <a
                  href={company.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-primary hover:underline"
                >
                  <Globe className="h-3.5 w-3.5" />
                  {company.website}
                </a>
              )}
              <Badge variant="secondary">{company.status}</Badge>
            </div>
          </div>
        </div>
        {company.description && (
          <p className="mt-4 whitespace-pre-line text-sm leading-6 text-muted-foreground">
            {company.description}
          </p>
        )}
      </Card>

      <h2 className="mt-10 text-xl font-semibold text-foreground">{t("openJobs")}</h2>
      {cards.length === 0 ? (
        <p className="mt-4 text-sm text-muted-foreground">{t("empty")}</p>
      ) : (
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {cards.map((job) => (
            <JobCard key={job.id} job={job} />
          ))}
        </div>
      )}
      <div className="mt-8">
        <Link href="/jobs" className={buttonVariants({ variant: "outline" })}>
          {t("browseJobs")}
        </Link>
      </div>
    </div>
  );
}
