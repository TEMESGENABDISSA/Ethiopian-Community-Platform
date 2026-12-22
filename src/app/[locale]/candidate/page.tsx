import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { PageHero } from "@/components/features/PageHero";
import { CandidateForm } from "@/components/features/jobs/CandidateForm";
import { getCandidateProfile } from "@/lib/jobs/queries";
import { requireUser } from "@/lib/auth";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("metadata");
  return { title: t("candidate") };
}

export default async function CandidatePage() {
  const user = await requireUser("/candidate");
  const t = await getTranslations("jobs.candidate");
  const profile = await getCandidateProfile(user.id);

  return (
    <>
      <PageHero title={t("title")} subtitle={t("subtitle")} />
      <section className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6">
        <CandidateForm initial={profile} />
      </section>
    </>
  );
}
