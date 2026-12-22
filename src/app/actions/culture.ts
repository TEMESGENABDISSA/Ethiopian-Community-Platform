"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requireUser } from "@/lib/auth";
import { requireAdmin } from "@/lib/admin";
import type { AuthResult } from "./auth";

const ARTICLE_STATUSES = ["draft", "pending", "published", "archived"];
const MAX_COVER_BYTES = 8 * 1024 * 1024;
const COVER_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif"];

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/[\s_]+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 60);
}

// ---------- public: user submissions ----------

export async function submitCultureStory(input: {
  title: string;
  body: string;
  locale: string;
  categoryId?: string;
}): Promise<AuthResult> {
  const user = await requireUser("/culture/submit");
  const title = input.title.trim();
  const body = input.body.trim();
  if (title.length < 5 || title.length > 200) return { error: "Title too short" };
  if (body.length < 50 || body.length > 20000) return { error: "Body too short" };
  if (!["en", "am"].includes(input.locale)) return { error: "Invalid locale" };

  const supabase = await createClient();
  const { error } = await supabase.from("culture_submissions").insert({
    user_id: user.id,
    title,
    body,
    locale: input.locale,
    category_id: input.categoryId || null,
    status: "pending",
  });
  if (error) return { error: error.message };
  revalidatePath("/culture/submit");
  return {};
}

export async function uploadCultureImage(
  formData: FormData,
): Promise<{ path?: string; error?: string }> {
  const user = await requireUser("/culture");
  const file = formData.get("file");
  if (!(file instanceof File)) return { error: "No file" };
  if (!COVER_TYPES.includes(file.type)) return { error: "Unsupported type" };
  if (file.size > MAX_COVER_BYTES) return { error: "File too large" };

  const supabase = await createClient();
  const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
  const path = `${user.id}/${crypto.randomUUID()}.${ext}`;
  const { error } = await supabase.storage
    .from("culture-media")
    .upload(path, file, { contentType: file.type });
  if (error) return { error: error.message };
  return { path };
}

// ---------- admin: articles ----------

export async function adminSaveArticle(input: {
  id?: string;
  slug?: string;
  title: Record<string, string>;
  excerpt?: Record<string, string>;
  body: Record<string, string>;
  categoryId?: string | null;
  sourceNote?: string;
  coverImagePath?: string | null;
  status: string;
}): Promise<AuthResult & { slug?: string }> {
  await requireAdmin("/admin/culture");
  if (!ARTICLE_STATUSES.includes(input.status)) return { error: "Invalid status" };
  const titleEn = input.title?.en?.trim();
  const bodyEn = input.body?.en?.trim();
  if (!titleEn || !bodyEn) return { error: "English title and body are required" };

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const slug =
    input.slug ||
    `${slugify(titleEn)}-${crypto.randomUUID().slice(0, 6)}`;

  const base = {
    slug,
    title_i18n: input.title,
    excerpt_i18n: input.excerpt ?? {},
    body_i18n: input.body,
    category_id: input.categoryId || null,
    source_note: input.sourceNote?.trim() || null,
    cover_image_path: input.coverImagePath || null,
    status: input.status,
  };

  const { error } = input.id
    ? await supabase.from("culture_articles").update(base).eq("id", input.id)
    : await supabase
        .from("culture_articles")
        .insert({ ...base, author_id: user!.id });
  if (error) return { error: error.message };

  revalidatePath("/culture");
  revalidatePath("/admin/culture");
  return { slug };
}

export async function adminSetArticleStatus(
  id: string,
  status: string,
): Promise<AuthResult> {
  await requireAdmin("/admin/culture");
  if (!ARTICLE_STATUSES.includes(status)) return { error: "Invalid status" };
  const supabase = await createClient();
  const { error } = await supabase
    .from("culture_articles")
    .update({ status })
    .eq("id", id);
  if (error) return { error: error.message };
  revalidatePath("/culture");
  revalidatePath("/admin/culture");
  return {};
}

export async function adminToggleFeatured(id: string, featured: boolean) {
  await requireAdmin("/admin/culture");
  const supabase = await createClient();
  const { error } = await supabase
    .from("culture_articles")
    .update({ featured })
    .eq("id", id);
  if (error) return { error: error.message };
  revalidatePath("/culture");
  revalidatePath("/admin/culture");
  return {};
}

// ---------- admin: submissions ----------

export async function adminReviewSubmission(input: {
  id: string;
  approve: boolean;
  note?: string;
  categoryId?: string | null;
}): Promise<AuthResult> {
  await requireAdmin("/admin/culture");
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: sub } = await supabase
    .from("culture_submissions")
    .select("id, title, body, locale, user_id, status, category_id")
    .eq("id", input.id)
    .maybeSingle();
  if (!sub) return { error: "Submission not found" };
  if (sub.status !== "pending") return { error: "Already reviewed" };

  let articleId: string | null = null;
  if (input.approve) {
    const locale = sub.locale as string;
    const i18n = { [locale]: sub.title };
    const bodyI18n = { [locale]: sub.body };
    const slug = `${slugify(sub.title as string)}-${crypto.randomUUID().slice(0, 6)}`;
    const { data: art, error: artErr } = await supabase
      .from("culture_articles")
      .insert({
        slug,
        title_i18n: i18n,
        excerpt_i18n: {},
        body_i18n: bodyI18n,
        category_id: input.categoryId ?? (sub.category_id as string | null),
        status: "published",
        author_id: sub.user_id as string,
      })
      .select("id")
      .single();
    if (artErr) return { error: artErr.message };
    articleId = art.id as string;
  }

  const { error } = await supabase
    .from("culture_submissions")
    .update({
      status: input.approve ? "approved" : "rejected",
      reviewer_id: user!.id,
      review_note: input.note?.trim() || null,
      article_id: articleId,
      reviewed_at: new Date().toISOString(),
    })
    .eq("id", input.id);
  if (error) return { error: error.message };

  revalidatePath("/culture");
  revalidatePath("/admin/culture");
  return {};
}
