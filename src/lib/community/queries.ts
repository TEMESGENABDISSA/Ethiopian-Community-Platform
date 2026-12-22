import { createClient } from "@/lib/supabase/server";
import { getLocale } from "next-intl/server";
import { pickI18n, type I18n } from "./i18n";
import { sanitizeSearch } from "@/lib/search";

export const PAGE_SIZE = 20;

export type Community = {
  id: string;
  cityId: string;
  cityName: string;
  citySlug: string;
  type: string;
  name: string;
  description: string;
  status: string;
  memberCount: number;
};

export type PostAuthor = {
  id: string;
  displayName: string | null;
  username: string | null;
  avatarUrl: string | null;
};

export type Post = {
  id: string;
  communityId: string;
  authorId: string | null;
  title: string;
  body: string;
  type: string;
  status: string;
  commentCount: number;
  reactionCount: number;
  createdAt: string;
  author: PostAuthor | null;
};

export type Comment = {
  id: string;
  postId: string;
  parentId: string | null;
  authorId: string | null;
  body: string;
  createdAt: string;
  author: PostAuthor | null;
  reactionCount: number;
  myReaction: string | null;
};

export type PostMedia = {
  id: string;
  kind: "image" | "video";
  url: string;
};

type AuthorEmbed = {
  id: string;
  display_name: string | null;
  username: string | null;
  avatar_path: string | null;
} | null;

function mapAuthor(a: AuthorEmbed): PostAuthor | null {
  if (!a) return null;
  return {
    id: a.id,
    displayName: a.display_name,
    username: a.username,
    avatarUrl: a.avatar_path,
  };
}

export async function getCommunities(opts: {
  q?: string;
  citySlug?: string;
  type?: string;
  page?: number;
}): Promise<{ items: Community[]; total: number }> {
  const supabase = await createClient();
  const locale = await getLocale();
  const page = Math.max(1, opts.page ?? 1);

  let query = supabase
    .from("communities")
    .select(
      "id, city_id, type, name_i18n, description_i18n, status, cities(slug, name_i18n), community_memberships(count)",
      { count: "exact" },
    )
    .eq("status", "active")
    .order("created_at", { ascending: false })
    .range((page - 1) * PAGE_SIZE, page * PAGE_SIZE - 1);

  if (opts.type) query = query.eq("type", opts.type);
  if (opts.citySlug) query = query.eq("cities.slug", opts.citySlug);
  const q = sanitizeSearch(opts.q);
  if (q) {
    query = query.or(
      `name_i18n->>en.ilike.%${q}%,name_i18n->>am.ilike.%${q}%`,
    );
  }

  const { data, count, error } = await query;
  if (error) return { items: [], total: 0 };

  const items = (data ?? []).map((row) => {
    const city = row.cities as unknown as {
      slug: string;
      name_i18n: I18n;
    } | null;
    const memberships = row.community_memberships as unknown as {
      count: number;
    }[] | null;
    return {
      id: row.id as string,
      cityId: row.city_id as string,
      cityName: pickI18n(city?.name_i18n, locale),
      citySlug: city?.slug ?? "",
      type: row.type as string,
      name: pickI18n(row.name_i18n as I18n, locale),
      description: pickI18n(row.description_i18n as I18n, locale),
      status: row.status as string,
      memberCount: memberships?.[0]?.count ?? 0,
    };
  });

  return { items, total: count ?? 0 };
}

export async function getCommunity(id: string) {
  const supabase = await createClient();
  const locale = await getLocale();

  const { data } = await supabase
    .from("communities")
    .select(
      "id, city_id, type, name_i18n, description_i18n, status, cities(slug, name_i18n)",
    )
    .eq("id", id)
    .eq("status", "active")
    .maybeSingle();
  if (!data) return null;

  const city = data.cities as unknown as { slug: string; name_i18n: I18n } | null;

  const [countRes, memberRes] = await Promise.all([
    supabase
      .from("community_memberships")
      .select("id", { count: "exact", head: true })
      .eq("community_id", id)
      .eq("status", "active"),
    supabase.auth.getUser().then(async ({ data: { user } }) => {
      if (!user) return null;
      const { data: m } = await supabase
        .from("community_memberships")
        .select("role, status")
        .eq("community_id", id)
        .eq("user_id", user.id)
        .eq("status", "active")
        .maybeSingle();
      return m;
    }),
  ]);

  return {
    id: data.id as string,
    cityId: data.city_id as string,
    cityName: pickI18n(city?.name_i18n, locale),
    citySlug: city?.slug ?? "",
    type: data.type as string,
    name: pickI18n(data.name_i18n as I18n, locale),
    description: pickI18n(data.description_i18n as I18n, locale),
    memberCount: countRes.count ?? 0,
    membership: memberRes as { role: string; status: string } | null,
  };
}

export async function getCommunityPosts(
  communityId: string,
  opts: { type?: string; q?: string; page?: number } = {},
): Promise<{ items: Post[]; total: number }> {
  const supabase = await createClient();
  const locale = await getLocale();
  const page = Math.max(1, opts.page ?? 1);

  let query = supabase
    .from("posts")
    .select(
      "id, community_id, author_id, title_i18n, body_i18n, type, status, comment_count, reaction_count, created_at, author:public_profiles!posts_author_id_fkey(id, display_name, username, avatar_path)",
      { count: "exact" },
    )
    .eq("community_id", communityId)
    .eq("status", "published")
    .order("created_at", { ascending: false })
    .range((page - 1) * PAGE_SIZE, page * PAGE_SIZE - 1);

  if (opts.type) query = query.eq("type", opts.type);
  const q = sanitizeSearch(opts.q);
  if (q) {
    query = query.or(
      `title_i18n->>en.ilike.%${q}%,title_i18n->>am.ilike.%${q}%,body_i18n->>en.ilike.%${q}%,body_i18n->>am.ilike.%${q}%`,
    );
  }

  const { data, count, error } = await query;
  if (error) return { items: [], total: 0 };

  const items = (data ?? []).map((row) => ({
    id: row.id as string,
    communityId: row.community_id as string,
    authorId: row.author_id as string | null,
    title: pickI18n(row.title_i18n as I18n, locale),
    body: pickI18n(row.body_i18n as I18n, locale),
    type: row.type as string,
    status: row.status as string,
    commentCount: row.comment_count as number,
    reactionCount: row.reaction_count as number,
    createdAt: row.created_at as string,
    author: mapAuthor(row.author as unknown as AuthorEmbed),
  }));

  return { items, total: count ?? 0 };
}

export async function getPost(id: string) {
  const supabase = await createClient();
  const locale = await getLocale();

  const { data } = await supabase
    .from("posts")
    .select(
      "id, community_id, author_id, title_i18n, body_i18n, type, status, comment_count, reaction_count, created_at, author:public_profiles!posts_author_id_fkey(id, display_name, username, avatar_path), communities(id, name_i18n)",
    )
    .eq("id", id)
    .eq("status", "published")
    .maybeSingle();
  if (!data) return null;

  const community = data.communities as unknown as { id: string; name_i18n: I18n } | null;

  const {
    data: { user },
  } = await supabase.auth.getUser();

  return {
    id: data.id as string,
    communityId: data.community_id as string,
    communityName: pickI18n(community?.name_i18n, locale),
    authorId: data.author_id as string | null,
    title: pickI18n(data.title_i18n as I18n, locale),
    body: pickI18n(data.body_i18n as I18n, locale),
    type: data.type as string,
    commentCount: data.comment_count as number,
    reactionCount: data.reaction_count as number,
    createdAt: data.created_at as string,
    author: mapAuthor(data.author as unknown as AuthorEmbed),
    viewerId: user?.id ?? null,
  };
}

export async function getPostMedia(postId: string): Promise<PostMedia[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("post_media")
    .select("id, kind, storage_bucket, storage_path, moderation_status")
    .eq("post_id", postId)
    .order("sort_order");

  return (data ?? []).map((m) => ({
    id: m.id as string,
    kind: m.kind as "image" | "video",
    url: supabase.storage
      .from(m.storage_bucket as string)
      .getPublicUrl(m.storage_path as string).data.publicUrl,
  }));
}

export async function getComments(postId: string): Promise<Comment[]> {
  const supabase = await createClient();
  const locale = await getLocale();

  const { data, error } = await supabase
    .from("comments")
    .select(
      "id, post_id, parent_id, author_id, body_i18n, created_at, author:public_profiles!comments_author_id_fkey(id, display_name, username, avatar_path)",
    )
    .eq("post_id", postId)
    .order("created_at", { ascending: true });
  if (error) return [];

  const ids = (data ?? []).map((r) => r.id as string);
  const countsRes = await supabase
    .from("reactions")
    .select("comment_id")
    .in("comment_id", ids.length ? ids : ["00000000-0000-0000-0000-000000000000"]);

  const countByComment = new Map<string, number>();
  for (const r of countsRes.data ?? []) {
    const cid = r.comment_id as string;
    countByComment.set(cid, (countByComment.get(cid) ?? 0) + 1);
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();
  const viewerId = user?.id ?? null;
  const myByComment = new Map<string, string>();
  if (viewerId && ids.length) {
    const { data: mine } = await supabase
      .from("reactions")
      .select("comment_id, type")
      .eq("user_id", viewerId)
      .in("comment_id", ids);
    for (const r of mine ?? []) {
      myByComment.set(r.comment_id as string, r.type as string);
    }
  }

  return (data ?? []).map((row) => ({
    id: row.id as string,
    postId: row.post_id as string,
    parentId: row.parent_id as string | null,
    authorId: row.author_id as string | null,
    body: pickI18n(row.body_i18n as I18n, locale),
    createdAt: row.created_at as string,
    author: mapAuthor(row.author as unknown as AuthorEmbed),
    reactionCount: countByComment.get(row.id as string) ?? 0,
    myReaction: myByComment.get(row.id as string) ?? null,
  }));
}

export async function getUserReaction(
  target: { postId?: string; commentId?: string },
): Promise<{ id: string; type: string } | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  let query = supabase.from("reactions").select("id, type").eq("user_id", user.id);
  query = target.postId
    ? query.eq("post_id", target.postId)
    : query.eq("comment_id", target.commentId!);
  const { data } = await query.maybeSingle();
  return data ? { id: data.id as string, type: data.type as string } : null;
}
