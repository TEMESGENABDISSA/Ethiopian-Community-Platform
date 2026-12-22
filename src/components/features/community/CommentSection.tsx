"use client";

import { useState } from "react";
import { useRouter } from "@/lib/i18n/navigation";
import { useLocale, useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/input";
import {
  createComment,
  updateComment,
  deleteComment,
} from "@/app/actions/community";
import { useToast } from "@/components/ui/toast";
import { PostActions } from "./PostActions";
import type { Comment } from "@/lib/community/queries";

function CommentItem({
  comment,
  viewerId,
  isAuthenticated,
  isMember,
  postId,
  locale,
  onReply,
  refresh,
}: {
  comment: Comment;
  viewerId: string | null;
  isAuthenticated: boolean;
  isMember: boolean;
  postId: string;
  locale: string;
  onReply: (parentId: string) => void;
  refresh: () => void;
}) {
  const t = useTranslations("communities");
  const { toast } = useToast();
  const [editing, setEditing] = useState(false);
  const [editBody, setEditBody] = useState(comment.body);
  const [pending, setPending] = useState(false);
  const isAuthor = viewerId !== null && viewerId === comment.authorId;
  const authorName =
    comment.author?.displayName ?? comment.author?.username ?? t("anonymous");

  async function saveEdit() {
    setPending(true);
    const result = await updateComment({
      commentId: comment.id,
      postId,
      body: editBody,
      locale,
    });
    setPending(false);
    if (result.error) {
      toast(result.error, "error");
      return;
    }
    setEditing(false);
    refresh();
  }

  async function remove() {
    if (!window.confirm(t("confirmDeleteComment"))) return;
    setPending(true);
    const result = await deleteComment({ commentId: comment.id, postId });
    setPending(false);
    if (result.error) {
      toast(result.error, "error");
      return;
    }
    toast(t("commentDeleted"), "success");
    refresh();
  }

  return (
    <li className="rounded-xl border border-border bg-card p-4">
      <div className="flex items-center gap-2 text-xs text-muted-foreground">
        <span className="font-semibold text-foreground">{authorName}</span>
        {isAuthor && <span>· {t("you")}</span>}
        <span>· {new Date(comment.createdAt).toLocaleString()}</span>
      </div>
      {editing ? (
        <div className="mt-2 space-y-2">
          <Textarea
            rows={2}
            value={editBody}
            onChange={(e) => setEditBody(e.target.value)}
          />
          <div className="flex gap-2">
            <Button size="sm" onClick={saveEdit} disabled={pending || !editBody.trim()}>
              {t("save")}
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                setEditing(false);
                setEditBody(comment.body);
              }}
            >
              {t("cancel")}
            </Button>
          </div>
        </div>
      ) : (
        <p className="mt-1 whitespace-pre-line text-sm text-foreground">
          {comment.body}
        </p>
      )}
      <div className="mt-2 flex items-center gap-3">
        <PostActions
          commentId={comment.id}
          initialReaction={
            (comment.myReaction as "like" | "celebrate" | "support" | null) ??
            null
          }
          initialCount={comment.reactionCount}
          isAuthenticated={isAuthenticated}
        />
        {isMember && !isAuthor && (
          <button
            type="button"
            onClick={() => onReply(comment.id)}
            className="text-xs font-medium text-primary hover:underline"
          >
            {t("reply")}
          </button>
        )}
        {isAuthor && (
          <>
            <button
              type="button"
              onClick={() => setEditing(true)}
              className="text-xs font-medium text-primary hover:underline"
            >
              {t("edit")}
            </button>
            <button
              type="button"
              onClick={remove}
              disabled={pending}
              className="text-xs font-medium text-destructive hover:underline"
            >
              {t("delete")}
            </button>
          </>
        )}
      </div>
    </li>
  );
}

export function CommentSection({
  postId,
  comments,
  viewerId,
  isAuthenticated,
  isMember,
}: {
  postId: string;
  comments: Comment[];
  viewerId: string | null;
  isAuthenticated: boolean;
  isMember: boolean;
}) {
  const t = useTranslations("communities");
  const locale = useLocale();
  const router = useRouter();
  const { toast } = useToast();
  const [body, setBody] = useState("");
  const [replyTo, setReplyTo] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  const topLevel = comments.filter((c) => !c.parentId);
  const replies = new Map<string, Comment[]>();
  for (const c of comments) {
    if (c.parentId) {
      replies.set(c.parentId, [...(replies.get(c.parentId) ?? []), c]);
    }
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!body.trim()) return;
    setPending(true);
    const result = await createComment({
      postId,
      parentId: replyTo,
      body,
      locale,
    });
    setPending(false);
    if (result.error) {
      toast(result.error, "error");
      return;
    }
    setBody("");
    setReplyTo(null);
    router.refresh();
  }

  function renderComment(c: Comment, depth: number) {
    return (
      <div key={c.id} className={depth > 0 ? "ml-6 mt-3" : "mt-3"}>
        <CommentItem
          comment={c}
          viewerId={viewerId}
          isAuthenticated={isAuthenticated}
          isMember={isMember}
          postId={postId}
          locale={locale}
          onReply={(id) => {
            setReplyTo(id);
            document.getElementById("comment-input")?.focus();
          }}
          refresh={() => router.refresh()}
        />
        {(replies.get(c.id) ?? []).map((r) => renderComment(r, depth + 1))}
      </div>
    );
  }

  return (
    <section className="mt-8">
      <h2 className="text-lg font-semibold text-foreground">
        {t("comments")} ({comments.length})
      </h2>

      {isMember ? (
        <form onSubmit={submit} className="mt-4 space-y-2">
          {replyTo && (
            <p className="text-xs text-muted-foreground">
              {t("reply")} ·{" "}
              <button
                type="button"
                className="text-primary hover:underline"
                onClick={() => setReplyTo(null)}
              >
                {t("cancel")}
              </button>
            </p>
          )}
          <Textarea
            id="comment-input"
            rows={2}
            required
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder={t("writeComment")}
          />
          <Button type="submit" size="sm" disabled={pending || !body.trim()}>
            {pending ? "…" : t("reply")}
          </Button>
        </form>
      ) : (
        <p className="mt-3 text-sm text-muted-foreground">
          {isAuthenticated ? t("joinToPost") : t("composerLogin")}
        </p>
      )}

      {comments.length === 0 ? (
        <p className="mt-4 text-sm text-muted-foreground">{t("noComments")}</p>
      ) : (
        <ul className="mt-4 space-y-1">
          {topLevel.map((c) => renderComment(c, 0))}
        </ul>
      )}
    </section>
  );
}
