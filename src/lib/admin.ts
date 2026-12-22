import { redirect } from "@/lib/i18n/navigation";
import { getLocale } from "next-intl/server";
import { createClient } from "@/lib/supabase/server";
import type { User } from "@supabase/supabase-js";

export async function isAdminUser(userId: string): Promise<boolean> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", userId)
    .eq("role", "admin");
  return (data ?? []).length > 0;
}

export async function requireAdmin(next?: string): Promise<User> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user || !(await isAdminUser(user.id))) {
    const locale = await getLocale();
    redirect({
      href: next ? { pathname: "/login", query: { next } } : "/login",
      locale,
    });
  }
  return user as User;
}
