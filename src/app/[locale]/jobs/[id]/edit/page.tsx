import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { getTranslations, getLocale } from "next-intl/server";
import { PageHero } from "@/components/features/PageHero";
import { JobForm } from "@/components/features/jobs/JobForm";
import { requireUser } from "@/lib/auth";
import { getJob, getMyCompanies } from "@/lib/jobs/queries";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("metadata");
  return { title: t("jobs") };
}

export default async function EditJobPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await requireUser(`/jobs/${id}/edit`);
  const locale = await getLocale();
  const job = await getJob(id);
  if (!job) notFound();
  if (!job.canManage) redirect(`/${locale}/jobs/${id}`);

  const companies = await getMyCompanies(user.id);
  const t = await getTranslations("jobs");

  return (
    <>
      <PageHero title={`${t("editJob")} — ${job.title}`} subtitle="" />
      <section className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6">
        <JobForm
          companies={companies}
          initial={{
            id: job.id,
            companyId: job.companyId,
            title: job.title,
            description: job.description,
            requirements: job.requirements,
            location: job.location,
            type: job.type,
            workMode: job.workMode,
            salaryMin: job.salaryMin?.toString() ?? "",
            salaryMax: job.salaryMax?.toString() ?? "",
            salaryCurrency: job.salaryCurrency,
            expiresAt: job.expiresAt?.slice(0, 10) ?? "",
            status: job.status,
          }}
        />
      </section>
    </>
  );
}
