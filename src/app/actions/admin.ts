"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/admin";
import type { AuthResult } from "./auth";

const BUSINESS_STATUSES = ["pending", "active", "suspended", "closed"];
const JOB_STATUSES = ["draft", "open", "paused", "closed", "removed"];
const EVENT_STATUSES = ["draft", "published", "cancelled", "completed"];
const PROMO_STATUSES = ["draft", "active", "paused", "ended"];
const COMMUNITY_STATUSES = ["active", "paused", "archived"];
const ROLES = ["member", "business_owner", "employer", "moderator", "admin"];
const SCOPES = ["moderation", "cities", "businesses", "admin"];

async function audit(
  supabase: Awaited<ReturnType<typeof createClient>>,
  action: string,
  entityType: string,
  entityId: string | null,
  before?: unknown,
  after?: unknown,
) {
  await supabase.rpc("admin_audit", {
    p_action: action,
    p_entity_type: entityType,
    p_entity_id: entityId,
    p_before: before ?? null,
    p_after: after ?? null,
  });
}

export async function adminSetUserRole(input: {
  userId: string;
  role: string;
  grant: boolean;
}): Promise<AuthResult> {
  await requireAdmin("/admin/users");
  if (!ROLES.includes(input.role)) return { error: "Invalid role" };
  const supabase = await createClient();
  const { error } = await supabase.rpc("admin_set_user_role", {
    p_user_id: input.userId,
    p_role: input.role,
    p_grant: input.grant,
  });
  if (error) return { error: error.message };
  await audit(supabase, input.grant ? "role_grant" : "role_revoke", "user", input.userId, null, {
    role: input.role,
  });
  revalidatePath("/admin/users");
  revalidatePath("/admin/roles");
  return {};
}

export async function adminSetAdminScope(input: {
  userId: string;
  scope: string;
  expiresAt: string | null;
  grant: boolean;
}): Promise<AuthResult> {
  await requireAdmin("/admin/roles");
  if (!SCOPES.includes(input.scope)) return { error: "Invalid scope" };
  const supabase = await createClient();
  const { error } = await supabase.rpc("admin_set_admin_scope", {
    p_user_id: input.userId,
    p_scope: input.scope,
    p_expires: input.expiresAt || null,
    p_grant: input.grant,
  });
  if (error) return { error: error.message };
  await audit(supabase, input.grant ? "scope_grant" : "scope_revoke", "user", input.userId, null, {
    scope: input.scope,
    expires_at: input.expiresAt,
  });
  revalidatePath("/admin/roles");
  return {};
}

async function setStatus(
  table: string,
  id: string,
  status: string,
  allowed: string[],
  action: string,
  revalidate: string[],
): Promise<AuthResult> {
  await requireAdmin(revalidate[0]);
  if (!allowed.includes(status)) return { error: "Invalid status" };
  const supabase = await createClient();
  const { data: before } = await supabase
    .from(table)
    .select("status")
    .eq("id", id)
    .maybeSingle();
  const { error } = await supabase
    .from(table)
    .update({ status })
    .eq("id", id);
  if (error) return { error: error.message };
  await audit(supabase, action, table, id, before, { status });
  for (const p of revalidate) revalidatePath(p);
  return {};
}

export async function adminSetBusinessStatus(id: string, status: string) {
  return setStatus("businesses", id, status, BUSINESS_STATUSES, "business_status", [
    "/admin/businesses",
    "/businesses",
  ]);
}

export async function adminSetJobStatus(id: string, status: string) {
  return setStatus("job_listings", id, status, JOB_STATUSES, "job_status", [
    "/admin/jobs",
    "/jobs",
  ]);
}

export async function adminSetEventStatus(id: string, status: string) {
  return setStatus("events", id, status, EVENT_STATUSES, "event_status", [
    "/admin/events",
    "/events",
  ]);
}

export async function adminSetPromotionStatus(id: string, status: string) {
  return setStatus("promotions", id, status, PROMO_STATUSES, "promotion_status", [
    "/admin/promotions",
    "/promotions",
  ]);
}

export async function adminSetCommunityStatus(id: string, status: string) {
  return setStatus("communities", id, status, COMMUNITY_STATUSES, "community_status", [
    "/admin/communities",
    "/communities",
  ]);
}

export async function adminSetPlatformSetting(input: {
  key: string;
  value: unknown;
}): Promise<AuthResult> {
  await requireAdmin("/admin/settings");
  if (!input.key.trim() || input.key.length > 100) return { error: "Invalid key" };
  const supabase = await createClient();
  const { data: before } = await supabase
    .from("platform_settings")
    .select("value")
    .eq("key", input.key)
    .maybeSingle();
  const { error } = await supabase.rpc("admin_set_platform_setting", {
    p_key: input.key.trim(),
    p_value: input.value,
  });
  if (error) return { error: error.message };
  await audit(supabase, "setting_update", "platform_setting", null, before?.value ?? null, input.value);
  revalidatePath("/admin/settings");
  return {};
}
