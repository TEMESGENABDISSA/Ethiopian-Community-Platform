import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { ArticleForm } from "@/components/features/admin/ArticleForm";
import { getCultureCategories } from "@/lib/culture/queries";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("admin.culturePage");
  return { title: t("newArticle") };
}

async function Body() {
  const categories = await getCultureCategories();
  return (
    <div className="space-y-6">
      <ArticleForm categories={categories} />
    </div>
  );
}

export default function NewCultureArticlePage() {
  return (
    <Suspense
      fallback={<div className="h-64 animate-pulse bg-accent/40" aria-hidden="true" />}
    >
      <Body />
    </Suspense>
  );
}
