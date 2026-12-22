import { createClient } from "@/lib/supabase/server";
import { getLocale } from "next-intl/server";
import { pickI18n, type I18n } from "@/lib/community/i18n";
import { sanitizeSearch } from "@/lib/search";

export const CULTURE_PAGE_SIZE = 12;
export const ADMIN_CULTURE_PAGE_SIZE = 20;

type Supabase = Awaited<ReturnType<typeof createClient>>;

function coverUrl(supabase: Supabase, path: string | null) {
  if (!path) return null;
  return supabase.storage.from("culture-media").getPublicUrl(path).data.publicUrl;
}

type AuthorEmbed = {
  id: string;
  display_name: string | null;
  username: string | null;
  avatar_path: string | null;
  bio_i18n: I18n;
} | null;

export type CultureAuthor = {
  id: string;
  name: string;
  username: string | null;
  avatarUrl: string | null;
  bio: string;
};

function mapAuthor(a: AuthorEmbed, locale: string): CultureAuthor | null {
  if (!a) return null;
  return {
    id: a.id,
    name: a.display_name ?? a.username ?? "Contributor",
    username: a.username,
    avatarUrl: a.avatar_path,
    bio: pickI18n(a.bio_i18n, locale),
  };
}

export type CultureCategory = {
  id: string;
  slug: string;
  name: string;
  description: string;
  articleCount: number;
};

export type CultureArticleCard = {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  coverUrl: string | null;
  categoryId: string | null;
  categorySlug: string | null;
  categoryName: string;
  author: CultureAuthor | null;
  publishedAt: string | null;
  featured: boolean;
  viewCount: number;
};

export type CultureArticle = CultureArticleCard & {
  body: string;
  sourceNote: string | null;
  status: string;
};

const ARTICLE_SELECT =
  "id, slug, title_i18n, excerpt_i18n, body_i18n, cover_image_path, source_note, status, featured, view_count, published_at, category_id, author_id, culture_categories(slug, name_i18n), public_profiles!culture_articles_author_id_fkey(display_name, username, avatar_path, bio_i18n)";

function mapArticle(
  row: Record<string, unknown>,
  supabase: Supabase,
  locale: string,
): CultureArticle {
  const cat = row.culture_categories as unknown as {
    slug: string;
    name_i18n: I18n;
  } | null;
  return {
    id: row.id as string,
    slug: row.slug as string,
    title: pickI18n(row.title_i18n as I18n, locale),
    excerpt: pickI18n(row.excerpt_i18n as I18n, locale),
    body: pickI18n(row.body_i18n as I18n, locale),
    coverUrl: coverUrl(supabase, row.cover_image_path as string | null),
    categoryId: (row.category_id as string | null) ?? null,
    categorySlug: cat?.slug ?? null,
    categoryName: pickI18n(cat?.name_i18n, locale),
    author: mapAuthor(row.public_profiles as unknown as AuthorEmbed, locale),
    publishedAt: row.published_at as string | null,
    featured: row.featured as boolean,
    viewCount: row.view_count as number,
    sourceNote: row.source_note as string | null,
    status: row.status as string,
  };
}

export async function getCultureCategories(): Promise<CultureCategory[]> {
  const supabase = await createClient();
  const locale = await getLocale();
  const { data } = await supabase
    .from("culture_categories")
    .select("id, slug, name_i18n, description_i18n, sort_order")
    .eq("status", "active")
    .order("sort_order");

  const cats = (data ?? []).map((c) => ({
    id: c.id as string,
    slug: c.slug as string,
    name: pickI18n(c.name_i18n as I18n, locale),
    description: pickI18n(c.description_i18n as I18n, locale),
  }));

  const { data: counts } = await supabase
    .from("culture_articles")
    .select("category_id")
    .eq("status", "published");
  const countMap = new Map<string, number>();
  for (const r of counts ?? []) {
    const cid = r.category_id as string | null;
    if (cid) countMap.set(cid, (countMap.get(cid) ?? 0) + 1);
  }
  return cats.map((c) => ({ ...c, articleCount: countMap.get(c.id) ?? 0 }));
}

export async function getCultureArticles(opts: {
  q?: string;
  category?: string;
  featured?: boolean;
  page?: number;
}): Promise<{ items: CultureArticleCard[]; total: number }> {
  const supabase = await createClient();
  const locale = await getLocale();
  const page = Math.max(1, opts.page ?? 1);

  let query = supabase
    .from("culture_articles")
    .select(
      "id, slug, title_i18n, excerpt_i18n, cover_image_path, featured, view_count, published_at, category_id, author_id, culture_categories(slug, name_i18n), public_profiles!culture_articles_author_id_fkey(display_name, username, avatar_path)",
      { count: "exact" },
    )
    .eq("status", "published")
    .order("published_at", { ascending: false, nullsFirst: false })
    .order("created_at", { ascending: false })
    .range((page - 1) * CULTURE_PAGE_SIZE, page * CULTURE_PAGE_SIZE - 1);

  if (opts.category) {
    query = query.eq("culture_categories.slug", opts.category);
  }
  if (opts.featured) query = query.eq("featured", true);
  const q = sanitizeSearch(opts.q);
  if (q) {
    query = query.or(
      `title_i18n->>en.ilike.%${q}%,title_i18n->>am.ilike.%${q}%,excerpt_i18n->>en.ilike.%${q}%,excerpt_i18n->>am.ilike.%${q}%`,
    );
  }

  const { data, count } = await query;
  const items = (data ?? []).map((r) =>
    toCard(
      mapArticle(
        { ...r, body_i18n: {}, source_note: null, status: "published" },
        supabase,
        locale,
      ),
    ),
  );
  return { items, total: count ?? 0 };
}

function toCard(a: CultureArticle): CultureArticleCard {
  return {
    id: a.id,
    slug: a.slug,
    title: a.title,
    excerpt: a.excerpt,
    coverUrl: a.coverUrl,
    categoryId: a.categoryId,
    categorySlug: a.categorySlug,
    categoryName: a.categoryName,
    author: a.author,
    publishedAt: a.publishedAt,
    featured: a.featured,
    viewCount: a.viewCount,
  };
}

export async function getFeaturedArticle(): Promise<CultureArticle | null> {
  const supabase = await createClient();
  const locale = await getLocale();
  const { data } = await supabase
    .from("culture_articles")
    .select(ARTICLE_SELECT)
    .eq("status", "published")
    .eq("featured", true)
    .order("published_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  return data ? mapArticle(data as Record<string, unknown>, supabase, locale) : null;
}

export async function getCultureArticle(slug: string): Promise<CultureArticle | null> {
  const supabase = await createClient();
  const locale = await getLocale();
  const { data } = await supabase
    .from("culture_articles")
    .select(ARTICLE_SELECT)
    .eq("slug", slug)
    .eq("status", "published")
    .maybeSingle();
  return data ? mapArticle(data as Record<string, unknown>, supabase, locale) : null;
}

export async function getRelatedArticles(
  article: CultureArticle,
  limit = 3,
): Promise<CultureArticleCard[]> {
  const supabase = await createClient();
  const locale = await getLocale();
  const { data } = await supabase
    .from("culture_articles")
    .select(
      "id, slug, title_i18n, excerpt_i18n, cover_image_path, featured, view_count, published_at, category_id, author_id, culture_categories(slug, name_i18n), public_profiles!culture_articles_author_id_fkey(display_name, username, avatar_path)",
    )
    .eq("status", "published")
    .neq("id", article.id)
    .order("published_at", { ascending: false })
    .limit(12);
  const rows = [...(data ?? [])].sort(
    (a, b) =>
      Number(b.category_id === article.categoryId) -
      Number(a.category_id === article.categoryId),
  );
  return rows.slice(0, limit).map((r) =>
    toCard(
      mapArticle(
        { ...r, body_i18n: {}, source_note: null, status: "published" },
        supabase,
        locale,
      ),
    ),
  );
}

// ---------- admin ----------

export type AdminSubmission = {
  id: string;
  title: string;
  body: string;
  locale: string;
  status: string;
  categoryName: string;
  reviewNote: string | null;
  authorName: string;
  createdAt: string;
  articleSlug: string | null;
};

export async function getAdminSubmissions(
  status?: string,
  page = 1,
): Promise<{ items: AdminSubmission[]; total: number }> {
  const supabase = await createClient();
  const from = (page - 1) * ADMIN_CULTURE_PAGE_SIZE;
  let query = supabase
    .from("culture_submissions")
    .select(
      "id, title, body, locale, status, review_note, created_at, user_id, category_id, article_id, culture_categories(name_i18n), culture_articles(slug), public_profiles!culture_submissions_user_id_fkey(display_name, username)",
      { count: "exact" },
    )
    .order("created_at", { ascending: false })
    .range(from, from + ADMIN_CULTURE_PAGE_SIZE - 1);
  if (status) query = query.eq("status", status);
  const { data, count } = await query;

  const items = (data ?? []).map((s) => {
    const cat = s.culture_categories as unknown as { name_i18n: I18n } | null;
    const art = s.culture_articles as unknown as { slug: string } | null;
    const author = s.public_profiles as unknown as {
      display_name: string | null;
      username: string | null;
    } | null;
    return {
      id: s.id as string,
      title: s.title as string,
      body: s.body as string,
      locale: s.locale as string,
      status: s.status as string,
      categoryName: pickI18n(cat?.name_i18n, "en"),
      reviewNote: s.review_note as string | null,
      authorName: author?.display_name ?? author?.username ?? "Member",
      createdAt: s.created_at as string,
      articleSlug: art?.slug ?? null,
    };
  });
  return { items, total: count ?? 0 };
}

export type AdminArticle = {
  id: string;
  slug: string;
  title: string;
  status: string;
  featured: boolean;
  categoryName: string;
  authorName: string;
  publishedAt: string | null;
  viewCount: number;
  createdAt: string;
};

export async function getAdminArticles(
  status?: string,
  page = 1,
): Promise<{ items: AdminArticle[]; total: number }> {
  const supabase = await createClient();
  const locale = await getLocale();
  const from = (page - 1) * ADMIN_CULTURE_PAGE_SIZE;
  let query = supabase
    .from("culture_articles")
    .select(
      "id, slug, title_i18n, status, featured, published_at, view_count, created_at, category_id, author_id, culture_categories(name_i18n), public_profiles!culture_articles_author_id_fkey(display_name, username)",
      { count: "exact" },
    )
    .order("created_at", { ascending: false })
    .range(from, from + ADMIN_CULTURE_PAGE_SIZE - 1);
  if (status) query = query.eq("status", status);
  const { data, count } = await query;

  const items = (data ?? []).map((a) => {
    const cat = a.culture_categories as unknown as { name_i18n: I18n } | null;
    const author = a.public_profiles as unknown as {
      display_name: string | null;
      username: string | null;
    } | null;
    return {
      id: a.id as string,
      slug: a.slug as string,
      title: pickI18n(a.title_i18n as I18n, locale),
      status: a.status as string,
      featured: a.featured as boolean,
      categoryName: pickI18n(cat?.name_i18n, locale),
      authorName: author?.display_name ?? author?.username ?? "—",
      publishedAt: a.published_at as string | null,
      viewCount: a.view_count as number,
      createdAt: a.created_at as string,
    };
  });
  return { items, total: count ?? 0 };
}

export async function getArticleForEdit(id: string) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("culture_articles")
    .select("id, slug, title_i18n, excerpt_i18n, body_i18n, cover_image_path, source_note, status, featured, category_id, author_id")
    .eq("id", id)
    .maybeSingle();
  return data;
}

export async function getMySubmissions() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return [];
  const { data } = await supabase
    .from("culture_submissions")
    .select("id, title, status, review_note, created_at, culture_articles(slug)")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(20);
  return (data ?? []).map((s) => {
    const art = s.culture_articles as unknown as { slug: string } | null;
    return {
      id: s.id as string,
      title: s.title as string,
      status: s.status as string,
      reviewNote: s.review_note as string | null,
      articleSlug: art?.slug ?? null,
      createdAt: s.created_at as string,
    };
  });
}

export async function getSubmissionForReview(id: string) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("culture_submissions")
    .select("id, title, body, locale, category_id, user_id, status")
    .eq("id", id)
    .maybeSingle();
  return data;
}
