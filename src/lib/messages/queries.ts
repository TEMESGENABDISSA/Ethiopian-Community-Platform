import { createClient } from "@/lib/supabase/server";
import { getLocale } from "next-intl/server";
import { pickI18n, type I18n } from "@/lib/community/i18n";
import { sanitizeSearch } from "@/lib/search";

export const MESSAGES_PAGE_SIZE = 30;

type Supabase = Awaited<ReturnType<typeof createClient>>;

export type ConversationSummary = {
  id: string;
  type: string;
  name: string;
  otherName: string | null;
  otherUserId: string | null;
  lastMessageAt: string | null;
  lastMessagePreview: string;
  unreadCount: number;
};

export async function getConversations(): Promise<ConversationSummary[]> {
  const supabase = await createClient();
  const locale = await getLocale();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return [];

  const { data: memberships } = await supabase
    .from("conversation_members")
    .select("conversation_id")
    .eq("user_id", user.id)
    .eq("status", "active");
  const convoIds = (memberships ?? []).map((m) => m.conversation_id as string);
  if (convoIds.length === 0) return [];

  const [convosRes, othersRes, msgsRes, unreadRes] = await Promise.all([
    supabase
      .from("conversations")
      .select("id, type, name_i18n, last_message_at")
      .in("id", convoIds)
      .order("last_message_at", { ascending: false, nullsFirst: false }),
    supabase
      .from("conversation_members")
      .select("conversation_id, user_id")
      .in("conversation_id", convoIds)
      .neq("user_id", user.id)
      .eq("status", "active"),
    supabase
      .from("messages")
      .select("conversation_id, body_i18n, created_at")
      .in("conversation_id", convoIds)
      .is("deleted_at", null)
      .order("created_at", { ascending: false })
      .limit(500),
    supabase.rpc("my_conversation_unread"),
  ]);

  const otherByConvo = new Map<string, string>();
  for (const m of othersRes.data ?? []) {
    if (!otherByConvo.has(m.conversation_id as string)) {
      otherByConvo.set(m.conversation_id as string, m.user_id as string);
    }
  }
  const otherIds = [...new Set([...otherByConvo.values()])];
  const { data: profiles } = otherIds.length
    ? await supabase
        .from("public_profiles")
        .select("id, display_name, username")
        .in("id", otherIds)
    : { data: [] };
  const profileById = new Map(
    (profiles ?? []).map((p) => [
      p.id as string,
      (p.display_name as string) ?? (p.username as string) ?? "Member",
    ]),
  );

  const lastByConvo = new Map<string, string>();
  for (const m of msgsRes.data ?? []) {
    const cid = m.conversation_id as string;
    if (!lastByConvo.has(cid)) {
      lastByConvo.set(cid, pickI18n(m.body_i18n as I18n, locale));
    }
  }
  const unreadByConvo = new Map<string, number>();
  for (const r of unreadRes.data ?? []) {
    unreadByConvo.set(
      r.conversation_id as string,
      Number(r.unread_count ?? 0),
    );
  }

  return (convosRes.data ?? []).map((c) => {
    const otherId = otherByConvo.get(c.id as string) ?? null;
    const name = pickI18n(c.name_i18n as I18n, locale);
    return {
      id: c.id as string,
      type: c.type as string,
      name,
      otherName: otherId ? (profileById.get(otherId) ?? "Member") : null,
      otherUserId: otherId,
      lastMessageAt: c.last_message_at as string | null,
      lastMessagePreview: lastByConvo.get(c.id as string) ?? "",
      unreadCount: unreadByConvo.get(c.id as string) ?? 0,
    };
  });
}

export type Message = {
  id: string;
  senderId: string | null;
  body: string;
  kind: string;
  mediaUrl: string | null;
  replyTo: string | null;
  deleted: boolean;
  createdAt: string;
  mine: boolean;
};

export async function getMessages(
  conversationId: string,
  before?: string,
): Promise<{ messages: Message[]; hasMore: boolean }> {
  const supabase = await createClient();
  const locale = await getLocale();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  let query = supabase
    .from("messages")
    .select("id, sender_id, body_i18n, kind, media_path, reply_to, deleted_at, created_at")
    .eq("conversation_id", conversationId)
    .order("created_at", { ascending: false })
    .order("id", { ascending: false })
    .limit(MESSAGES_PAGE_SIZE + 1);
  if (before) query = query.lt("created_at", before);

  const { data } = await query;
  const rows = data ?? [];
  const hasMore = rows.length > MESSAGES_PAGE_SIZE;
  const page = rows.slice(0, MESSAGES_PAGE_SIZE);

  const mediaPaths = page
    .map((m) => m.media_path as string | null)
    .filter((p): p is string => Boolean(p));
  const signed = new Map<string, string>();
  if (mediaPaths.length) {
    const { data: urls } = await supabase.storage
      .from("message-media")
      .createSignedUrls(mediaPaths, 3600);
    for (const u of urls ?? []) {
      if (u.path && u.signedUrl) signed.set(u.path, u.signedUrl);
    }
  }

  const messages = page.map((m) => ({
    id: m.id as string,
    senderId: m.sender_id as string | null,
    body: pickI18n(m.body_i18n as I18n, locale),
    kind: m.kind as string,
    mediaUrl: m.media_path ? (signed.get(m.media_path as string) ?? null) : null,
    replyTo: m.reply_to as string | null,
    deleted: m.deleted_at != null,
    createdAt: m.created_at as string,
    mine: user !== null && m.sender_id === user.id,
  }));

  // chronological order for rendering
  messages.reverse();
  return { messages, hasMore };
}

export async function getConversationMembers(conversationId: string) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("conversation_members")
    .select("user_id, role, status, public_profiles(display_name, username)")
    .eq("conversation_id", conversationId)
    .eq("status", "active");
  return (data ?? []).map((m) => {
    const p = m.public_profiles as unknown as {
      display_name: string | null;
      username: string | null;
    } | null;
    return {
      userId: m.user_id as string,
      role: m.role as string,
      name: p?.display_name ?? p?.username ?? "Member",
    };
  });
}

export type AppNotification = {
  id: string;
  type: string;
  actorName: string | null;
  entityType: string | null;
  entityId: string | null;
  payload: Record<string, unknown>;
  read: boolean;
  createdAt: string;
};

export async function getNotifications(
  supabase: Supabase,
  limit = 50,
): Promise<AppNotification[]> {
  const { data } = await supabase
    .from("notifications")
    .select("id, type, actor_id, entity_type, entity_id, payload, read_at, created_at")
    .order("created_at", { ascending: false })
    .limit(limit);
  const rows = data ?? [];
  const actorIds = [
    ...new Set(
      rows.map((r) => r.actor_id as string | null).filter(Boolean) as string[],
    ),
  ];
  const { data: actors } = actorIds.length
    ? await supabase
        .from("public_profiles")
        .select("id, display_name, username")
        .in("id", actorIds)
    : { data: [] };
  const nameById = new Map(
    (actors ?? []).map((a) => [
      a.id as string,
      (a.display_name as string) ?? (a.username as string) ?? "Someone",
    ]),
  );
  return rows.map((r) => ({
    id: r.id as string,
    type: r.type as string,
    actorName: r.actor_id ? (nameById.get(r.actor_id as string) ?? null) : null,
    entityType: r.entity_type as string | null,
    entityId: r.entity_id as string | null,
    payload: (r.payload as Record<string, unknown>) ?? {},
    read: r.read_at != null,
    createdAt: r.created_at as string,
  }));
}

export async function getUnreadNotificationCount(supabase: Supabase) {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return 0;
  const { count } = await supabase
    .from("notifications")
    .select("id", { count: "exact", head: true })
    .eq("user_id", user.id)
    .is("read_at", null);
  return count ?? 0;
}

export async function searchUsers(q0: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const q = sanitizeSearch(q0);
  if (!user || !q) return [];
  const { data } = await supabase
    .from("public_profiles")
    .select("id, display_name, username, avatar_path")
    .or(
      `display_name.ilike.%${q}%,username.ilike.%${q}%`,
    )
    .neq("id", user.id)
    .limit(8);
  return (data ?? []).map((p) => ({
    id: p.id as string,
    name: (p.display_name as string) ?? (p.username as string) ?? "Member",
    username: p.username as string | null,
    avatarPath: p.avatar_path as string | null,
  }));
}
