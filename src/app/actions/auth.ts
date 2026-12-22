"use server";

import { getTranslations } from "next-intl/server";
import { redirect } from "@/lib/i18n/navigation";
import { getLocale } from "next-intl/server";
import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export type AuthResult = { error?: string; info?: string };

function siteUrl() {
  return process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
}

export async function signUp(input: {
  email: string;
  password: string;
  displayName: string;
}): Promise<AuthResult> {
  const t = await getTranslations("auth");
  const supabase = await createClient();
  const { error } = await supabase.auth.signUp({
    email: input.email,
    password: input.password,
    options: {
      data: { display_name: input.displayName },
      emailRedirectTo: `${siteUrl()}/auth/callback?next=/account`,
    },
  });
  if (error) return { error: error.message };
  return { info: t("checkEmail") };
}

export async function signIn(input: {
  email: string;
  password: string;
  next?: string;
}): Promise<AuthResult> {
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({
    email: input.email,
    password: input.password,
  });
  if (error) return { error: "Invalid email or password." };
  const locale = await getLocale();
  const target = input.next?.startsWith("/") ? input.next : "/account";
  redirect({ href: target, locale });
  return {};
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  const locale = await getLocale();
  redirect({ href: "/", locale });
}

export async function requestPasswordReset(email: string): Promise<AuthResult> {
  const t = await getTranslations("auth");
  const supabase = await createClient();
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${siteUrl()}/auth/callback?next=/reset-password`,
  });
  if (error) return { error: error.message };
  return { info: t("resetSent") };
}

export async function updatePassword(newPassword: string): Promise<AuthResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "unauthenticated" };
  const { error } = await supabase.auth.updateUser({ password: newPassword });
  if (error) return { error: error.message };
  return {};
}

export async function updateProfile(input: {
  displayName: string;
  username: string;
  bio: string;
  cityId: string | null;
}): Promise<AuthResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "unauthenticated" };

  const { error } = await supabase
    .from("profiles")
    .update({
      display_name: input.displayName || null,
      username: input.username || null,
      bio_i18n: input.bio ? { en: input.bio } : {},
      primary_city_id: input.cityId || null,
    })
    .eq("id", user.id);
  if (error) return { error: error.message };

  revalidatePath("/account");
  return {};
}

export async function uploadAvatar(formData: FormData): Promise<AuthResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "unauthenticated" };

  const file = formData.get("avatar");
  if (!(file instanceof File) || file.size === 0) {
    return { error: "No file provided" };
  }
  if (file.size > 2 * 1024 * 1024) {
    return { error: "File too large (max 2MB)" };
  }

  const ext = file.name.split(".").pop()?.toLowerCase() ?? "png";
  const path = `${user.id}/avatar.${ext}`;
  const { error: uploadError } = await supabase.storage
    .from("avatars")
    .upload(path, file, { upsert: true });
  if (uploadError) return { error: uploadError.message };

  const { data } = supabase.storage.from("avatars").getPublicUrl(path);
  const { error } = await supabase
    .from("profiles")
    .update({ avatar_path: data.publicUrl })
    .eq("id", user.id);
  if (error) return { error: error.message };

  revalidatePath("/account");
  return {};
}
