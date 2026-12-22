import { Link } from "@/lib/i18n/navigation";
import { useLocale, useTranslations } from "next-intl";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import type { CultureArticleCard } from "@/lib/culture/queries";

export function ArticleCard({ article }: { article: CultureArticleCard }) {
  const t = useTranslations("culture");
  const locale = useLocale();

  return (
    <Card className="flex flex-col overflow-hidden p-0 transition-shadow hover:shadow-raised">
      <Link href={`/culture/${article.slug}`} className="block">
        {article.coverUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={article.coverUrl}
            alt={article.title}
            className="h-44 w-full object-cover"
          />
        ) : (
          <div className="flex h-44 w-full items-center justify-center bg-gradient-to-br from-primary/15 to-gold/20 text-4xl" aria-hidden="true">
            ኢ
          </div>
        )}
      </Link>
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center gap-2">
          {article.categoryName && (
            <Badge variant="gold">{article.categoryName}</Badge>
          )}
          {article.featured && <Badge variant="secondary">{t("featured")}</Badge>}
        </div>
        <Link href={`/culture/${article.slug}`} className="mt-3 block">
          <h3 className="text-base font-semibold leading-snug text-foreground hover:text-primary">
            {article.title}
          </h3>
        </Link>
        <p className="mt-2 line-clamp-3 text-sm text-muted-foreground">
          {article.excerpt}
        </p>
        <div className="mt-auto flex items-center justify-between pt-4 text-xs text-muted-foreground">
          <span>
            {article.author?.name}
            {article.publishedAt &&
              ` · ${new Date(article.publishedAt).toLocaleDateString(locale, {
                year: "numeric",
                month: "short",
                day: "numeric",
              })}`}
          </span>
          <Link
            href={`/culture/${article.slug}`}
            className="font-medium text-primary hover:underline"
          >
            {t("readMore")} →
          </Link>
        </div>
      </div>
    </Card>
  );
}
