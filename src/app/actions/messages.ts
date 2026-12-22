"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getMessages, searchUsers } from "@/lib/messages/queries";
import type { AuthResult } from "./auth";

async function currentUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return { supabase, user };
}

const IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const MAX_IMAGE = 8 * 1024 * 1024;

export async function startConversation(userId: string): Promise<AuthResult & { conversationId?: string }> {
  const { supabase, user } = await currentUser();
  if (!user) return { error: "unauthenticated" };
  const { data, error } = await supabase.rpc("get_or_create_direct_conversation", {
    p_user: userId,
  });
  if (error) return { error: error.message };
  revalidatePath("/messages");
  return { conversationId: data as string };
}

export async function sendMessage(
  conversationId: string,
  body: string,
  locale: string,
  replyTo?: string | null,
  formData?: FormData,
): Promise<AuthResult> {
  const { supabase, user } = await currentUser();
  if (!user) return { error: "unauthenticated" };

  const trimmed = body.trim();
  let mediaPath: string | null = null;

  if (formData) {
    const file = formData.get("image");
    if (file instanceof File && file.size > 0) {
      if (!IMAGE_TYPES.has(file.type)) return { error: "JPEG, PNG or WebP only" };
      if (file.size > MAX_IMAGE) return { error: "Max 8MB" };
      const ext = file.name.split(".").pop()?.toLowerCase() ?? "jpg";
      mediaPath = `${user.id}/${conversationId}/${crypto.randomUUID()}.${ext}`;
      const { error } = await supabase.storage
        .from("message-media")
        .upload(mediaPath, file);
      if (error) return { error: error.message };
    }
  }

  if (!trimmed && !mediaPath) return { error: "Empty message" };

  const { error } = await supabase.from("messages").insert({
    conversation_id: conversationId,
    sender_id: user.id,
    body_i18n: trimmed ? { [locale]: trimmed } : {},
    kind: mediaPath ? "image" : "text",
    media_path: mediaPath,
    reply_to: replyTo || null,
  });
  if (error) return { error: error.message };

  revalidatePath(`/messages/${conversationId}`);
  revalidatePath("/messages");
  return {};
}

export async function searchUsersAction(q: string) {
  const { user } = await currentUser();
  if (!user) return [];
  return searchUsers(q);
}

export async function loadOlderMessages(
  conversationId: string,
  before: string,
) {
  const { user } = await currentUser();
  if (!user) return { messages: [], hasMore: false };
  return getMessages(conversationId, before);
}

export async function deleteMessage(messageId: string): Promise<AuthResult> {
  const { supabase, user } = await currentUser();
  if (!user) return { error: "unauthenticated" };
  const { error } = await supabase
    .from("messages")
    .update({ deleted_at: new Date().toISOString() })
    .eq("id", messageId)
    .eq("sender_id", user.id);
  if (error) return { error: error.message };
  revalidatePath("/messages");
  return {};
}

export async function markConversationRead(conversationId: string): Promise<AuthResult> {
  const { supabase, user } = await currentUser();
  if (!user) return { error: "unauthenticated" };
  const { error } = await supabase
    .from("conversation_members")
    .update({ last_read_at: new Date().toISOString() })
    .eq("conversation_id", conversationId)
    .eq("user_id", user.id);
  if (error) return { error: error.message };
  return {};
}

export async function leaveConversation(conversationId: string): Promise<AuthResult> {
  const { supabase, user } = await currentUser();
  if (!user) return { error: "unauthenticated" };
  const { error } = await supabase
    .from("conversation_members")
    .update({ status: "left" })
    .eq("conversation_id", conversationId)
    .eq("user_id", user.id);
  if (error) return { error: error.message };
  revalidatePath("/messages");
  return {};
}

export async function markNotificationRead(id: string): Promise<AuthResult> {
  const { supabase, user } = await currentUser();
  if (!user) return { error: "unauthenticated" };
  const { error } = await supabase
    .from("notifications")
    .update({ read_at: new Date().toISOString() })
    .eq("id", id)
    .eq("user_id", user.id)
    .is("read_at", null);
  if (error) return { error: error.message };
  revalidatePath("/notifications");
  return {};
}

export async function markAllNotificationsRead(): Promise<AuthResult> {
  const { supabase, user } = await currentUser();
  if (!user) return { error: "unauthenticated" };
  const { error } = await supabase
    .from("notifications")
    .update({ read_at: new Date().toISOString() })
    .eq("user_id", user.id)
    .is("read_at", null);
  if (error) return { error: error.message };
  revalidatePath("/notifications");
  return {};
}
