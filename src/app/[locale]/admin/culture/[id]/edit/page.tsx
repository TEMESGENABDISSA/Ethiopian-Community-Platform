import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArticleForm, type ArticleInitial } from "@/components/features/admin/ArticleForm";
import {
  getArticleForEdit,
  getCultureCategories,
} from "@/lib/culture/queries";
import { createClient } from "@/lib/supabase/server";
import type { I18n } from "@/lib/community/i18n";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("admin.culturePage");
  return { title: t("editArticle") };
}

type Params = Promise<{ id: string }>;

async function Body({ params }: { params: Params }) {
  const { id } = await params;
  const [article, categories] = await Promise.all([
    getArticleForEdit(id),
    getCultureCategories(),
  ]);
  if (!article) notFound();

  const supabase = await createClient();
  const coverPath = article.cover_image_path as string | null;
  const initial: ArticleInitial = {
    id: article.id as string,
    slug: article.slug as string,
    title: (article.title_i18n as I18n) ?? {},
    excerpt: (article.excerpt_i18n as I18n) ?? {},
    body: (article.body_i18n as I18n) ?? {},
    categoryId: (article.category_id as string | null) ?? null,
    sourceNote: (article.source_note as string | null) ?? "",
    coverImagePath: coverPath,
    status: article.status as string,
    coverUrl: coverPath
      ? supabase.storage.from("culture-media").getPublicUrl(coverPath).data.publicUrl
      : null,
  };

  return <ArticleForm categories={categories} initial={initial} />;
}

export default function EditCultureArticlePage({
  params,
}: {
  params: Params;
}) {
  return (
    <Suspense
      fallback={<div className="h-64 animate-pulse bg-accent/40" aria-hidden="true" />}
    >
      <Body params={params} />
    </Suspense>
  );
}
