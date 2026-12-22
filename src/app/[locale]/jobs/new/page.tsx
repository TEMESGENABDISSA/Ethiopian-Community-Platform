import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { redirect } from "@/lib/i18n/navigation";
import { getLocale } from "next-intl/server";
import { PageHero } from "@/components/features/PageHero";
import { JobForm } from "@/components/features/jobs/JobForm";
import { requireUser } from "@/lib/auth";
import { getMyCompanies } from "@/lib/jobs/queries";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("metadata");
  return { title: t("jobs") };
}

export default async function NewJobPage() {
  const user = await requireUser("/jobs/new");
  const locale = await getLocale();
  const t = await getTranslations("jobs");
  const companies = await getMyCompanies(user.id);

  if (companies.length === 0) {
    redirect({ href: "/employer", locale });
  }

  return (
    <>
      <PageHero title={t("newJob")} subtitle="" />
      <section className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6">
        <JobForm companies={companies} />
      </section>
    </>
  );
}
