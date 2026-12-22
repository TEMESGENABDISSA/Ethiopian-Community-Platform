import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { Link } from "@/lib/i18n/navigation";
import { Card } from "@/components/ui/card";
import { Input, Select } from "@/components/ui/input";
import { Button, buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArticleCard } from "@/components/features/culture/ArticleCard";
import { Pagination } from "@/components/features/community/Pagination";
import {
  getCultureArticles,
  getCultureCategories,
  getFeaturedArticle,
  CULTURE_PAGE_SIZE,
} from "@/lib/culture/queries";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("culture");
  return { title: t("title"), description: t("subtitle") };
}

type SearchParams = Promise<{ q?: string; category?: string; page?: string }>;

async function Body({ searchParams }: { searchParams: SearchParams }) {
  const t = await getTranslations("culture");
  const sp = await searchParams;
  const page = Math.max(1, parseInt(sp.page ?? "1", 10) || 1);
  const [categories, featured, { items, total }] = await Promise.all([
    getCultureCategories(),
    getFeaturedArticle(),
    getCultureArticles({
      q: sp.q,
      category: sp.category,
      page,
    }),
  ]);
  const showFeatured = page === 1 && !sp.q && !sp.category && featured;

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
      <div className="max-w-2xl">
        <h1 className="text-3xl font-bold text-foreground">{t("title")}</h1>
        <p className="mt-2 text-muted-foreground">{t("subtitle")}</p>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_280px]">
        <div className="min-w-0">
          {showFeatured && (
            <Link href={`/culture/${featured.slug}`} className="block">
              <Card className="mb-8 overflow-hidden p-0 transition-shadow hover:shadow-raised">
                {featured.coverUrl && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={featured.coverUrl}
                    alt={featured.title}
                    className="h-64 w-full object-cover sm:h-80"
                  />
                )}
                <div className="p-6">
                  <Badge variant="gold">{t("featured")}</Badge>
                  <h2 className="mt-3 text-2xl font-bold text-foreground">
                    {featured.title}
                  </h2>
                  <p className="mt-2 text-muted-foreground">
                    {featured.excerpt}
                  </p>
                </div>
              </Card>
            </Link>
          )}

          <form method="get" className="mb-6 flex flex-col gap-2 sm:flex-row">
            {sp.category && (
              <input type="hidden" name="category" value={sp.category} />
            )}
            <Input
              name="q"
              defaultValue={sp.q ?? ""}
              placeholder={t("searchPlaceholder")}
              className="sm:max-w-xs"
            />
            <Select name="category" defaultValue={sp.category ?? ""} className="sm:w-52">
              <option value="">{t("allCategories")}</option>
              {categories.map((c) => (
                <option key={c.id} value={c.slug}>
                  {c.name}
                </option>
              ))}
            </Select>
            <Button type="submit" variant="outline">
              {t("search")}
            </Button>
          </form>

          {items.length === 0 ? (
            <p className="py-12 text-center text-sm text-muted-foreground">
              {sp.q || sp.category ? t("noResults") : t("empty")}
            </p>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2">
              {items.map((a) => (
                <ArticleCard key={a.id} article={a} />
              ))}
            </div>
          )}

          <Pagination
            page={page}
            total={total}
            pageSize={CULTURE_PAGE_SIZE}
            basePath="/culture"
            params={{ q: sp.q, category: sp.category }}
          />
        </div>

        <aside className="space-y-6">
          <Card className="p-5">
            <h2 className="text-sm font-semibold text-foreground">
              {t("categoriesTitle")}
            </h2>
            <p className="mt-1 text-xs text-muted-foreground">
              {t("categoriesSubtitle")}
            </p>
            <ul className="mt-4 space-y-1">
              {categories.map((c) => (
                <li key={c.id}>
                  <Link
                    href={`/culture?category=${c.slug}`}
                    className={`flex items-center justify-between rounded-lg px-3 py-2 text-sm transition-colors hover:bg-accent ${
                      sp.category === c.slug
                        ? "bg-accent font-medium text-foreground"
                        : "text-muted-foreground"
                    }`}
                  >
                    <span>{c.name}</span>
                    <span className="text-xs">{c.articleCount}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </Card>
          <Card className="border-gold/40 bg-gold/5 p-5">
            <h2 className="text-sm font-semibold text-foreground">
              {t("submitCta")}
            </h2>
            <p className="mt-1 text-xs text-muted-foreground">
              {t("submitSubtitle")}
            </p>
            <Link
              href="/culture/submit"
              className={`${buttonVariants({ size: "sm" })} mt-3`}
            >
              {t("submitCta")}
            </Link>
          </Card>
          <p className="text-xs leading-5 text-muted-foreground">
            {t("editorialNote")}
          </p>
        </aside>
      </div>
    </div>
  );
}

export default function CulturePage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  return (
    <Suspense
      fallback={<div className="h-64 animate-pulse bg-accent/40" aria-hidden="true" />}
    >
      <Body searchParams={searchParams} />
    </Suspense>
  );
}
