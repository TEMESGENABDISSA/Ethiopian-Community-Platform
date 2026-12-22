import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { Link } from "@/lib/i18n/navigation";
import { createClient } from "@/lib/supabase/server";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import { ArticleCard } from "@/components/features/culture/ArticleCard";
import {
  getCultureArticle,
  getRelatedArticles,
} from "@/lib/culture/queries";

type Params = Promise<{ slug: string }>;

export async function generateMetadata({
  params,
}: {
  params: Params;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = await getCultureArticle(slug);
  if (!article) return {};
  return { title: article.title, description: article.excerpt };
}

export default async function CultureArticlePage({
  params,
}: {
  params: Params;
}) {
  const { slug } = await params;
  const [t, article] = await Promise.all([
    getTranslations("culture"),
    getCultureArticle(slug),
  ]);
  if (!article) notFound();

  const supabase = await createClient();
  await supabase.rpc("culture_article_view", { p_id: article.id });
  const related = await getRelatedArticles(article);

  const paragraphs = article.body.split(/\n{2,}/).filter(Boolean);

  return (
    <article className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6">
      <Link
        href="/culture"
        className={buttonVariants({ variant: "ghost", size: "sm" })}
      >
        {t("backToCulture")}
      </Link>

      <header className="mt-4">
        {article.categoryName && (
          <Badge variant="gold">{article.categoryName}</Badge>
        )}
        <h1 className="mt-3 text-3xl font-bold leading-tight text-foreground sm:text-4xl">
          {article.title}
        </h1>
        {article.excerpt && (
          <p className="mt-3 text-lg text-muted-foreground">{article.excerpt}</p>
        )}
        <div className="mt-5 flex items-center gap-3 border-b border-border pb-5">
          {article.author?.avatarUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={article.author.avatarUrl}
              alt=""
              className="h-10 w-10 rounded-full object-cover"
            />
          ) : (
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-sm font-bold text-primary">
              {(article.author?.name ?? "?").slice(0, 1).toUpperCase()}
            </div>
          )}
          <div className="text-sm">
            <p className="font-medium text-foreground">
              {article.author?.name ?? t("byAuthor", { name: "—" })}
            </p>
            <p className="text-xs text-muted-foreground">
              {article.publishedAt &&
                t("publishedOn", {
                  date: new Date(article.publishedAt).toLocaleDateString(
                    undefined,
                    { year: "numeric", month: "long", day: "numeric" },
                  ),
                })}
              {article.viewCount > 0 && ` · ${t("views", { count: article.viewCount })}`}
            </p>
          </div>
        </div>
      </header>

      {article.coverUrl && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={article.coverUrl}
          alt={article.title}
          className="mt-6 w-full rounded-2xl object-cover"
        />
      )}

      <div className="mt-8 space-y-5">
        {paragraphs.map((p, i) => (
          <p key={i} className="text-base leading-8 text-foreground/90">
            {p}
          </p>
        ))}
      </div>

      {article.sourceNote && (
        <Card className="mt-10 border-gold/40 bg-gold/5 p-5">
          <h2 className="text-sm font-semibold text-foreground">
            {t("sourceNote")}
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            {article.sourceNote}
          </p>
        </Card>
      )}

      {article.author?.bio && (
        <Card className="mt-6 p-5">
          <p className="text-sm font-medium text-foreground">
            {article.author.name}
          </p>
          <p className="mt-1 text-sm text-muted-foreground">{article.author.bio}</p>
        </Card>
      )}

      {related.length > 0 && (
        <section className="mt-12">
          <h2 className="text-xl font-bold text-foreground">
            {t("relatedArticles")}
          </h2>
          <div className="mt-4 grid gap-5 sm:grid-cols-3">
            {related.map((a) => (
              <ArticleCard key={a.id} article={a} />
            ))}
          </div>
        </section>
      )}
    </article>
  );
}
