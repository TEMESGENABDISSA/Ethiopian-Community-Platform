"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import type { AuthResult } from "./auth";
import { POST_TYPES, type PostType } from "@/lib/community/types";

async function currentUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return { supabase, user };
}

// ---------- membership ----------

export async function joinCommunity(communityId: string): Promise<AuthResult> {
  const { supabase, user } = await currentUser();
  if (!user) return { error: "unauthenticated" };
  const { error } = await supabase.from("community_memberships").insert({
    community_id: communityId,
    user_id: user.id,
    role: "member",
    status: "active",
  });
  if (error) return { error: error.message };
  revalidatePath("/communities");
  revalidatePath(`/communities/${communityId}`);
  return {};
}

export async function leaveCommunity(communityId: string): Promise<AuthResult> {
  const { supabase, user } = await currentUser();
  if (!user) return { error: "unauthenticated" };
  const { error } = await supabase
    .from("community_memberships")
    .update({ status: "left" })
    .eq("community_id", communityId)
    .eq("user_id", user.id)
    .eq("status", "active");
  if (error) return { error: error.message };
  revalidatePath("/communities");
  revalidatePath(`/communities/${communityId}`);
  return {};
}

// ---------- posts ----------



export async function createPost(input: {
  communityId: string;
  title?: string;
  body: string;
  type: string;
  locale: string;
}): Promise<AuthResult & { postId?: string }> {
  const { supabase, user } = await currentUser();
  if (!user) return { error: "unauthenticated" };
  if (!input.body.trim()) return { error: "Body is required" };
  const type = POST_TYPES.includes(input.type as PostType)
    ? (input.type as PostType)
    : "discussion";

  const { data, error } = await supabase
    .from("posts")
    .insert({
      community_id: input.communityId,
      author_id: user.id,
      title_i18n: input.title?.trim()
        ? { [input.locale]: input.title.trim() }
        : {},
      body_i18n: { [input.locale]: input.body.trim() },
      type,
      status: "published",
    })
    .select("id")
    .single();
  if (error) return { error: error.message };

  revalidatePath(`/communities/${input.communityId}`);
  return { postId: data.id as string };
}

export async function updatePost(input: {
  postId: string;
  title?: string;
  body: string;
  type: string;
  locale: string;
}): Promise<AuthResult> {
  const { supabase, user } = await currentUser();
  if (!user) return { error: "unauthenticated" };
  if (!input.body.trim()) return { error: "Body is required" };
  const type = POST_TYPES.includes(input.type as PostType)
    ? (input.type as PostType)
    : "discussion";

  const { data: existing } = await supabase
    .from("posts")
    .select("title_i18n, body_i18n")
    .eq("id", input.postId)
    .eq("author_id", user.id)
    .maybeSingle();
  if (!existing) return { error: "Not found" };

  const { error } = await supabase
    .from("posts")
    .update({
      title_i18n: {
        ...((existing.title_i18n as Record<string, string>) ?? {}),
        ...(input.title?.trim() ? { [input.locale]: input.title.trim() } : {}),
      },
      body_i18n: {
        ...((existing.body_i18n as Record<string, string>) ?? {}),
        [input.locale]: input.body.trim(),
      },
      type,
      updated_at: new Date().toISOString(),
    })
    .eq("id", input.postId)
    .eq("author_id", user.id);
  if (error) return { error: error.message };

  revalidatePath(`/posts/${input.postId}`);
  return {};
}

export async function deletePost(postId: string): Promise<AuthResult> {
  const { supabase, user } = await currentUser();
  if (!user) return { error: "unauthenticated" };
  const { error } = await supabase
    .from("posts")
    .delete()
    .eq("id", postId)
    .eq("author_id", user.id);
  if (error) return { error: error.message };
  revalidatePath("/communities");
  return {};
}

// ---------- media ----------

const MAX_MEDIA = 4;
const MAX_MEDIA_BYTES = 25 * 1024 * 1024;
const ALLOWED_MEDIA = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "video/mp4",
  "video/webm",
]);

export async function uploadPostMedia(
  postId: string,
  formData: FormData,
): Promise<AuthResult> {
  const { supabase, user } = await currentUser();
  if (!user) return { error: "unauthenticated" };

  const { data: post } = await supabase
    .from("posts")
    .select("id, author_id")
    .eq("id", postId)
    .maybeSingle();
  if (!post || post.author_id !== user.id) return { error: "Forbidden" };

  const { count } = await supabase
    .from("post_media")
    .select("id", { count: "exact", head: true })
    .eq("post_id", postId);
  const files = formData.getAll("media").filter((f): f is File => f instanceof File);
  if ((count ?? 0) + files.length > MAX_MEDIA) {
    return { error: `Maximum ${MAX_MEDIA} attachments` };
  }

  for (const [i, file] of files.entries()) {
    if (!ALLOWED_MEDIA.has(file.type)) {
      return { error: `Unsupported file type: ${file.type || "unknown"}` };
    }
    if (file.size > MAX_MEDIA_BYTES) {
      return { error: "File too large (max 25MB)" };
    }
    const ext = file.name.split(".").pop()?.toLowerCase() ?? "bin";
    const path = `${user.id}/${postId}/${crypto.randomUUID()}.${ext}`;
    const { error: upErr } = await supabase.storage
      .from("post-media")
      .upload(path, file);
    if (upErr) return { error: upErr.message };

    const kind = file.type.startsWith("video/") ? "video" : "image";
    const { error: rowErr } = await supabase.from("post_media").insert({
      post_id: postId,
      storage_bucket: "post-media",
      storage_path: path,
      kind,
      sort_order: (count ?? 0) + i,
    });
    if (rowErr) return { error: rowErr.message };
  }

  revalidatePath(`/posts/${postId}`);
  return {};
}

// ---------- comments ----------

export async function createComment(input: {
  postId: string;
  parentId?: string | null;
  body: string;
  locale: string;
}): Promise<AuthResult> {
  const { supabase, user } = await currentUser();
  if (!user) return { error: "unauthenticated" };
  if (!input.body.trim()) return { error: "Body is required" };

  const { error } = await supabase.from("comments").insert({
    post_id: input.postId,
    parent_id: input.parentId ?? null,
    author_id: user.id,
    body_i18n: { [input.locale]: input.body.trim() },
    status: "published",
  });
  if (error) return { error: error.message };

  revalidatePath(`/posts/${input.postId}`);
  return {};
}

export async function updateComment(input: {
  commentId: string;
  postId: string;
  body: string;
  locale: string;
}): Promise<AuthResult> {
  const { supabase, user } = await currentUser();
  if (!user) return { error: "unauthenticated" };
  if (!input.body.trim()) return { error: "Body is required" };

  const { data: existing } = await supabase
    .from("comments")
    .select("body_i18n")
    .eq("id", input.commentId)
    .eq("author_id", user.id)
    .maybeSingle();
  if (!existing) return { error: "Not found" };

  const { error } = await supabase
    .from("comments")
    .update({
      body_i18n: {
        ...((existing.body_i18n as Record<string, string>) ?? {}),
        [input.locale]: input.body.trim(),
      },
      updated_at: new Date().toISOString(),
    })
    .eq("id", input.commentId)
    .eq("author_id", user.id);
  if (error) return { error: error.message };

  revalidatePath(`/posts/${input.postId}`);
  return {};
}

export async function deleteComment(input: {
  commentId: string;
  postId: string;
}): Promise<AuthResult> {
  const { supabase, user } = await currentUser();
  if (!user) return { error: "unauthenticated" };
  const { error } = await supabase
    .from("comments")
    .delete()
    .eq("id", input.commentId)
    .eq("author_id", user.id);
  if (error) return { error: error.message };
  revalidatePath(`/posts/${input.postId}`);
  return {};
}

// ---------- reactions ----------

export async function toggleReaction(input: {
  postId?: string;
  commentId?: string;
  type?: string;
}): Promise<AuthResult & { active?: boolean }> {
  const { supabase, user } = await currentUser();
  if (!user) return { error: "unauthenticated" };
  const type = input.type === "celebrate" || input.type === "support" ? input.type : "like";

  let existingQuery = supabase
    .from("reactions")
    .select("id, type")
    .eq("user_id", user.id);
  existingQuery = input.postId
    ? existingQuery.eq("post_id", input.postId)
    : existingQuery.eq("comment_id", input.commentId!);
  const { data: existing } = await existingQuery.maybeSingle();

  if (existing) {
    if (existing.type === type) {
      const { error } = await supabase
        .from("reactions")
        .delete()
        .eq("id", existing.id as string);
      if (error) return { error: error.message };
      return { active: false };
    }
    const { error } = await supabase
      .from("reactions")
      .update({ type })
      .eq("id", existing.id as string);
    if (error) return { error: error.message };
    return { active: true };
  }

  const { error } = await supabase.from("reactions").insert({
    post_id: input.postId ?? null,
    comment_id: input.commentId ?? null,
    user_id: user.id,
    type,
  });
  if (error) return { error: error.message };
  return { active: true };
}

// ---------- reporting ----------

export const REPORT_REASONS = [
  "harassment",
  "hate_speech",
  "spam",
  "scam",
  "privacy",
  "illegal",
  "other",
] as const;

export async function reportContent(input: {
  targetType: string;
  targetId: string;
  reason: string;
  details?: string;
}): Promise<AuthResult> {
  const { supabase, user } = await currentUser();
  if (!user) return { error: "unauthenticated" };
  if (!REPORT_REASONS.includes(input.reason as (typeof REPORT_REASONS)[number])) {
    return { error: "Invalid reason" };
  }

  const { error } = await supabase.from("content_reports").insert({
    reporter_id: user.id,
    target_type: input.targetType,
    target_id: input.targetId,
    reason: input.reason,
    details: input.details?.trim() || null,
    status: "open",
  });
  if (error) return { error: error.message };
  return {};
}
