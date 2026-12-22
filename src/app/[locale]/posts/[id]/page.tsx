import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { Link } from "@/lib/i18n/navigation";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { PostActions } from "@/components/features/community/PostActions";
import { PostManageButtons } from "@/components/features/community/PostManageButtons";
import { CommentSection } from "@/components/features/community/CommentSection";
import { MediaGallery } from "@/components/features/community/MediaGallery";
import {
  getPost,
  getPostMedia,
  getComments,
  getUserReaction,
  getCommunity,
} from "@/lib/community/queries";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const post = await getPost(id);
  return { title: post?.title || "Post" };
}

async function PostBody({ id }: { id: string }) {
  const t = await getTranslations("communities");
  const post = await getPost(id);
  if (!post) notFound();

  const [media, comments, reaction, community] = await Promise.all([
    getPostMedia(id),
    getComments(id),
    getUserReaction({ postId: id }),
    getCommunity(post.communityId),
  ]);

  const isAuthor = post.viewerId !== null && post.viewerId === post.authorId;
  const isMember = Boolean(community?.membership);
  const authorName =
    post.author?.displayName ?? post.author?.username ?? t("anonymous");

  return (
    <article className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6">
      <Link
        href={`/communities/${post.communityId}`}
        className="text-sm font-medium text-primary hover:underline"
      >
        ← {post.communityName}
      </Link>

      <Card className="mt-4 p-6">
        <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          <Badge variant="secondary">{t(`postTypeLabel.${post.type}`)}</Badge>
          <span>·</span>
          <span className="font-medium text-foreground">{authorName}</span>
          {post.viewerId === post.authorId && (
            <>
              <span>·</span>
              <span>{t("you")}</span>
            </>
          )}
          <span>·</span>
          <time dateTime={post.createdAt}>
            {new Date(post.createdAt).toLocaleString()}
          </time>
        </div>
        {post.title && (
          <h1 className="mt-3 text-2xl font-bold text-foreground">
            {post.title}
          </h1>
        )}
        <p className="mt-3 whitespace-pre-line text-base leading-7 text-foreground">
          {post.body}
        </p>
        <MediaGallery media={media} />
        <div className="mt-5 border-t border-border pt-4">
          <PostActions
            postId={post.id}
            initialReaction={
              (reaction?.type as "like" | "celebrate" | "support" | null) ?? null
            }
            initialCount={post.reactionCount}
            isAuthenticated={post.viewerId !== null}
          />
        </div>
        {isAuthor && (
          <div className="mt-4 border-t border-border pt-4">
            <PostManageButtons
              postId={post.id}
              communityId={post.communityId}
              title={post.title}
              body={post.body}
              type={post.type}
            />
          </div>
        )}
      </Card>

      <CommentSection
        postId={post.id}
        comments={comments}
        viewerId={post.viewerId}
        isAuthenticated={post.viewerId !== null}
        isMember={isMember}
      />
    </article>
  );
}

export default async function PostPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <Suspense
      fallback={<div className="h-64 animate-pulse bg-accent/40" aria-hidden="true" />}
    >
      <PostBody id={id} />
    </Suspense>
  );
}
