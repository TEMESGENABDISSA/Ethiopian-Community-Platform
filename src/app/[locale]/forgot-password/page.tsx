import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { PageHero } from "@/components/features/PageHero";
import { ForgotPasswordForm } from "@/components/features/auth/ForgotPasswordForm";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("metadata");
  return { title: t("forgotPassword") };
}

export default async function ForgotPasswordPage() {
  const t = await getTranslations("auth");
  return (
    <>
      <PageHero title={t("resetTitle")} subtitle={t("resetSubtitle")} />
      <section className="mx-auto w-full max-w-md px-4 py-12 sm:px-6">
        <ForgotPasswordForm />
      </section>
    </>
  );
}
