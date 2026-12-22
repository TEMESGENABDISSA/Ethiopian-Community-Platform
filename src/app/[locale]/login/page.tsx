import type { Metadata } from "next";
import { Suspense } from "react";
import { getTranslations } from "next-intl/server";
import { PageHero } from "@/components/features/PageHero";
import { LoginForm } from "@/components/features/auth/LoginForm";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("metadata");
  return { title: t("login") };
}

export default async function LoginPage() {
  const t = await getTranslations("auth");
  return (
    <>
      <PageHero title={t("loginTitle")} subtitle={t("loginSubtitle")} />
      <section className="mx-auto w-full max-w-md px-4 py-12 sm:px-6">
        <Suspense fallback={<div className="h-96 animate-pulse rounded-2xl bg-accent/40" />}>
          <LoginForm />
        </Suspense>
      </section>
    </>
  );
}
