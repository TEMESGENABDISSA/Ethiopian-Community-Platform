"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import type { AuthResult } from "./auth";

export type ModerateAction = "dismiss" | "escalate" | "remove_content";

async function requireModerator() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { supabase, user: null, allowed: false };
  const { data } = await supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", user.id)
    .in("role", ["moderator", "admin"]);
  return { supabase, user, allowed: (data ?? []).length > 0 };
}

export async function moderateReport(input: {
  reportId: string;
  action: ModerateAction;
}): Promise<AuthResult> {
  const { supabase, user, allowed } = await requireModerator();
  if (!user) return { error: "unauthenticated" };
  if (!allowed) return { error: "Forbidden" };

  const { data: report } = await supabase
    .from("content_reports")
    .select("id, target_type, target_id, reason, status")
    .eq("id", input.reportId)
    .maybeSingle();
  if (!report) return { error: "Report not found" };

  if (input.action === "dismiss") {
    const { error } = await supabase
      .from("content_reports")
      .update({ status: "dismissed" })
      .eq("id", report.id as string);
    if (error) return { error: error.message };
  } else if (input.action === "escalate") {
    const { error } = await supabase
      .from("content_reports")
      .update({ status: "escalated" })
      .eq("id", report.id as string);
    if (error) return { error: error.message };
  } else {
    // remove the reported content, then log the moderation action
    if (report.target_type === "post") {
      const { error } = await supabase
        .from("posts")
        .update({
          status: "removed",
          removed_at: new Date().toISOString(),
          removed_by: user.id,
        })
        .eq("id", report.target_id as string);
      if (error) return { error: error.message };
    } else if (report.target_type === "comment") {
      const { error } = await supabase
        .from("comments")
        .update({ status: "removed", deleted_at: new Date().toISOString() })
        .eq("id", report.target_id as string);
      if (error) return { error: error.message };
    }

    const { error: actionErr } = await supabase
      .from("moderation_actions")
      .insert({
        report_id: report.id,
        actor_id: user.id,
        action: "remove_content",
        target_type: report.target_type,
        target_id: report.target_id,
        reason: report.reason,
      });
    if (actionErr) return { error: actionErr.message };

    const { error } = await supabase
      .from("content_reports")
      .update({ status: "actioned" })
      .eq("id", report.id as string);
    if (error) return { error: error.message };
  }

  revalidatePath("/moderation");
  return {};
}
