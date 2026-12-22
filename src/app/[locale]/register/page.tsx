import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { PageHero } from "@/components/features/PageHero";
import { RegisterForm } from "@/components/features/auth/RegisterForm";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("metadata");
  return { title: t("register") };
}

export default async function RegisterPage() {
  const t = await getTranslations("auth");
  return (
    <>
      <PageHero title={t("registerTitle")} subtitle={t("registerSubtitle")} />
      <section className="mx-auto w-full max-w-md px-4 py-12 sm:px-6">
        <RegisterForm />
      </section>
    </>
  );
}
