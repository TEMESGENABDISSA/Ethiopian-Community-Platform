import { redirect } from "@/lib/i18n/navigation";
import { getLocale } from "next-intl/server";
import { createClient } from "@/lib/supabase/server";
import type { User } from "@supabase/supabase-js";

export type AppRole =
  | "member"
  | "business_owner"
  | "employer"
  | "moderator"
  | "admin";

export async function getUser(): Promise<User | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user;
}

export async function requireUser(next?: string): Promise<User> {
  const user = await getUser();
  if (!user) {
    const locale = await getLocale();
    redirect({
      href: next ? { pathname: "/login", query: { next } } : "/login",
      locale,
    });
  }
  return user as User;
}

export async function getRoles(userId: string): Promise<AppRole[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", userId);
  return (data ?? []).map((r) => r.role as AppRole);
}

export async function hasAnyRole(userId: string, roles: AppRole[]) {
  const userRoles = await getRoles(userId);
  return roles.some((r) => userRoles.includes(r));
}
