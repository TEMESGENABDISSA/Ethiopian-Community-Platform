import type { Metadata } from "next";
import { Suspense } from "react";
import { getTranslations } from "next-intl/server";
import { PageHero } from "@/components/features/PageHero";
import { ResetPasswordForm } from "@/components/features/auth/ResetPasswordForm";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("metadata");
  return { title: t("resetPassword") };
}

export default async function ResetPasswordPage() {
  const t = await getTranslations("auth");
  return (
    <>
      <PageHero title={t("newPasswordTitle")} subtitle={t("newPasswordSubtitle")} />
      <section className="mx-auto w-full max-w-md px-4 py-12 sm:px-6">
        <Suspense fallback={<div className="h-64 animate-pulse rounded-2xl bg-accent/40" />}>
          <ResetPasswordForm />
        </Suspense>
      </section>
    </>
  );
}
