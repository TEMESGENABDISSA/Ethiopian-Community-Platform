import { Link } from "@/lib/i18n/navigation";
import { useTranslations } from "next-intl";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import type { Post } from "@/lib/community/queries";

export function PostCard({ post }: { post: Post }) {
  const t = useTranslations("communities");
  const authorName =
    post.author?.displayName ?? post.author?.username ?? t("anonymous");
  const excerpt =
    post.body.length > 220 ? `${post.body.slice(0, 220)}…` : post.body;

  return (
    <Card className="p-5 transition-shadow hover:shadow-raised">
      <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
        <Badge variant="secondary">{t(`postTypeLabel.${post.type}`)}</Badge>
        <span aria-hidden="true">·</span>
        <span className="font-medium text-foreground">{authorName}</span>
        <span aria-hidden="true">·</span>
        <time dateTime={post.createdAt}>
          {new Date(post.createdAt).toLocaleDateString()}
        </time>
      </div>
      {post.title && (
        <h3 className="mt-2 text-base font-semibold text-foreground">
          {post.title}
        </h3>
      )}
      <p className="mt-1 whitespace-pre-line text-sm leading-6 text-muted-foreground">
        {excerpt}
      </p>
      <div className="mt-3 flex items-center gap-4 text-xs text-muted-foreground">
        <Link
          href={`/posts/${post.id}`}
          className="font-medium text-primary hover:underline"
        >
          {t("commentsCount", { count: post.commentCount })}
        </Link>
        <span>{t("reactions", { count: post.reactionCount })}</span>
      </div>
    </Card>
  );
}
