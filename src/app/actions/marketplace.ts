"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import type { AuthResult } from "./auth";

async function currentUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return { supabase, user };
}

function i18n(text: string, locale: string) {
  return text.trim() ? { [locale]: text.trim() } : {};
}

function mergeI18n(existing: unknown, text: string, locale: string) {
  const base =
    existing && typeof existing === "object" && !Array.isArray(existing)
      ? (existing as Record<string, string>)
      : {};
  const next = { ...base };
  const trimmed = text.trim();
  if (trimmed) next[locale] = trimmed;
  else delete next[locale];
  return next;
}

const EVENT_STATUSES = ["draft", "published", "cancelled", "completed"];
const PROMO_STATUSES = ["draft", "active", "paused", "ended"];
const PROMO_KINDS = ["offer", "announcement", "service_ad", "product"];
const IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const MAX_IMAGE = 8 * 1024 * 1024;

// ---------- shared media upload ----------

async function uploadImage(
  supabase: Awaited<ReturnType<typeof createClient>>,
  userId: string,
  folder: string,
  formData: FormData,
  field = "image",
): Promise<{ path?: string; error?: string }> {
  const file = formData.get(field);
  if (!(file instanceof File) || file.size === 0) return {};
  if (!IMAGE_TYPES.has(file.type)) return { error: "JPEG, PNG or WebP only" };
  if (file.size > MAX_IMAGE) return { error: "Max 8MB" };
  const ext = file.name.split(".").pop()?.toLowerCase() ?? "jpg";
  const path = `${userId}/${folder}/${crypto.randomUUID()}.${ext}`;
  const { error } = await supabase.storage
    .from("business-media")
    .upload(path, file, { upsert: true });
  if (error) return { error: error.message };
  return { path };
}

// ---------- events ----------

export type EventInput = {
  title: string;
  description: string;
  venue?: string;
  categoryId?: string | null;
  cityId?: string | null;
  startsAt?: string | null;
  endsAt?: string | null;
  isOnline?: boolean;
  capacity?: number | null;
  status?: string;
  locale: string;
};

export async function createEvent(
  input: EventInput,
  formData?: FormData,
): Promise<AuthResult & { eventId?: string }> {
  const { supabase, user } = await currentUser();
  if (!user) return { error: "unauthenticated" };
  if (!input.title.trim() || !input.description.trim()) {
    return { error: "Title and description are required" };
  }

  let coverPath: string | null = null;
  if (formData) {
    const up = await uploadImage(supabase, user.id, "events", formData);
    if (up.error) return { error: up.error };
    coverPath = up.path ?? null;
  }

  const { data, error } = await supabase
    .from("events")
    .insert({
      organizer_id: user.id,
      title_i18n: { [input.locale]: input.title.trim() },
      description_i18n: { [input.locale]: input.description.trim() },
      venue_i18n: i18n(input.venue ?? "", input.locale),
      category_id: input.categoryId || null,
      city_id: input.cityId || null,
      starts_at: input.startsAt || null,
      ends_at: input.endsAt || null,
      is_online: Boolean(input.isOnline),
      capacity: input.capacity && input.capacity > 0 ? input.capacity : null,
      cover_path: coverPath,
      status: EVENT_STATUSES.includes(input.status ?? "") ? input.status! : "published",
    })
    .select("id")
    .single();
  if (error) return { error: error.message };

  revalidatePath("/events");
  return { eventId: data.id as string };
}

export async function updateEvent(
  eventId: string,
  input: EventInput,
  formData?: FormData,
): Promise<AuthResult> {
  const { supabase, user } = await currentUser();
  if (!user) return { error: "unauthenticated" };
  if (!input.title.trim() || !input.description.trim()) {
    return { error: "Title and description are required" };
  }

  const { data: existing } = await supabase
    .from("events")
    .select("title_i18n, description_i18n, venue_i18n")
    .eq("id", eventId)
    .eq("organizer_id", user.id)
    .maybeSingle();
  if (!existing) return { error: "Forbidden" };

  const update: Record<string, unknown> = {
    title_i18n: mergeI18n(existing.title_i18n, input.title, input.locale),
    description_i18n: mergeI18n(existing.description_i18n, input.description, input.locale),
    venue_i18n: mergeI18n(existing.venue_i18n, input.venue ?? "", input.locale),
    category_id: input.categoryId || null,
    city_id: input.cityId || null,
    starts_at: input.startsAt || null,
    ends_at: input.endsAt || null,
    is_online: Boolean(input.isOnline),
    capacity: input.capacity && input.capacity > 0 ? input.capacity : null,
    status: EVENT_STATUSES.includes(input.status ?? "") ? input.status : "published",
  };

  if (formData) {
    const up = await uploadImage(supabase, user.id, "events", formData);
    if (up.error) return { error: up.error };
    if (up.path) update.cover_path = up.path;
  }

  const { error } = await supabase
    .from("events")
    .update(update)
    .eq("id", eventId)
    .eq("organizer_id", user.id);
  if (error) return { error: error.message };

  revalidatePath(`/events/${eventId}`);
  revalidatePath("/events");
  return {};
}

export async function setEventStatus(
  eventId: string,
  status: string,
): Promise<AuthResult> {
  const { supabase, user } = await currentUser();
  if (!user) return { error: "unauthenticated" };
  if (!["draft", "published", "cancelled", "completed"].includes(status)) {
    return { error: "Invalid status" };
  }
  const { error } = await supabase
    .from("events")
    .update({ status })
    .eq("id", eventId)
    .eq("organizer_id", user.id);
  if (error) return { error: error.message };
  revalidatePath(`/events/${eventId}`);
  revalidatePath("/events");
  return {};
}

export async function registerForEvent(eventId: string): Promise<AuthResult> {
  const { supabase, user } = await currentUser();
  if (!user) return { error: "unauthenticated" };

  const { data: existing } = await supabase
    .from("event_registrations")
    .select("id, status")
    .eq("event_id", eventId)
    .eq("user_id", user.id)
    .maybeSingle();

  if (existing) {
    if (["registered", "waitlisted", "attended"].includes(existing.status as string)) {
      return { error: "Already registered" };
    }
    // re-register after cancel/no-show — capacity trigger re-checks on update
    const { error } = await supabase
      .from("event_registrations")
      .update({ status: "registered" })
      .eq("id", existing.id);
    if (error) return { error: error.message };
  } else {
    const { error } = await supabase.from("event_registrations").insert({
      event_id: eventId,
      user_id: user.id,
      status: "registered",
    });
    if (error) return { error: error.message };
  }

  revalidatePath(`/events/${eventId}`);
  revalidatePath("/events");
  return {};
}

export async function cancelEventRegistration(
  eventId: string,
): Promise<AuthResult> {
  const { supabase, user } = await currentUser();
  if (!user) return { error: "unauthenticated" };
  const { error } = await supabase
    .from("event_registrations")
    .update({ status: "cancelled" })
    .eq("event_id", eventId)
    .eq("user_id", user.id)
    .in("status", ["registered", "waitlisted"]);
  if (error) return { error: error.message };
  revalidatePath(`/events/${eventId}`);
  revalidatePath("/events");
  return {};
}

export async function removeAttendee(
  registrationId: string,
  eventId: string,
): Promise<AuthResult> {
  const { supabase, user } = await currentUser();
  if (!user) return { error: "unauthenticated" };
  const { error } = await supabase
    .from("event_registrations")
    .update({ status: "cancelled" })
    .eq("id", registrationId)
    .eq("event_id", eventId);
  if (error) return { error: error.message };
  revalidatePath(`/events/${eventId}`);
  return {};
}

// ---------- businesses ----------

export type BusinessInput = {
  name: string;
  description?: string;
  phone?: string;
  website?: string;
  categoryId?: string | null;
  cityId?: string | null;
  status?: string;
  locale: string;
};

export async function createBusiness(
  input: BusinessInput,
  formData?: FormData,
): Promise<AuthResult & { businessId?: string }> {
  const { supabase, user } = await currentUser();
  if (!user) return { error: "unauthenticated" };
  if (!input.name.trim()) return { error: "Name is required" };

  let logoPath: string | null = null;
  let coverPath: string | null = null;
  if (formData) {
    const logo = await uploadImage(supabase, user.id, "businesses", formData, "logo");
    if (logo.error) return { error: logo.error };
    logoPath = logo.path ?? null;
    const cover = await uploadImage(supabase, user.id, "businesses", formData, "cover");
    if (cover.error) return { error: cover.error };
    coverPath = cover.path ?? null;
  }

  const slug =
    input.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") +
    "-" +
    crypto.randomUUID().slice(0, 6);

  const { data, error } = await supabase
    .from("businesses")
    .insert({
      owner_id: user.id,
      name_i18n: { [input.locale]: input.name.trim() },
      slug,
      description_i18n: i18n(input.description ?? "", input.locale),
      phone: input.phone?.trim() || null,
      website: input.website?.trim() || null,
      category_id: input.categoryId || null,
      city_id: input.cityId || null,
      logo_path: logoPath,
      cover_path: coverPath,
      // owners cannot self-verify; staff activate via admin tooling
      status: "pending",
    })
    .select("id")
    .single();
  if (error) return { error: error.message };

  revalidatePath("/businesses");
  revalidatePath("/business/mine");
  return { businessId: data.id as string };
}

export async function updateBusiness(
  businessId: string,
  input: BusinessInput,
  formData?: FormData,
): Promise<AuthResult> {
  const { supabase, user } = await currentUser();
  if (!user) return { error: "unauthenticated" };
  if (!input.name.trim()) return { error: "Name is required" };

  const { data: existing } = await supabase
    .from("businesses")
    .select("slug, name_i18n, description_i18n")
    .eq("id", businessId)
    .eq("owner_id", user.id)
    .maybeSingle();
  if (!existing) return { error: "Forbidden" };

  const update: Record<string, unknown> = {
    name_i18n: mergeI18n(existing.name_i18n, input.name, input.locale),
    description_i18n: mergeI18n(existing.description_i18n, input.description ?? "", input.locale),
    phone: input.phone?.trim() || null,
    website: input.website?.trim() || null,
    category_id: input.categoryId || null,
    city_id: input.cityId || null,
    // status intentionally omitted — only staff may change verification state
  };

  if (formData) {
    const logo = await uploadImage(supabase, user.id, "businesses", formData, "logo");
    if (logo.error) return { error: logo.error };
    if (logo.path) update.logo_path = logo.path;
    const cover = await uploadImage(supabase, user.id, "businesses", formData, "cover");
    if (cover.error) return { error: cover.error };
    if (cover.path) update.cover_path = cover.path;
  }

  const { error } = await supabase
    .from("businesses")
    .update(update)
    .eq("id", businessId)
    .eq("owner_id", user.id);
  if (error) return { error: error.message };

  if (existing?.slug) revalidatePath(`/businesses/${existing.slug}`);
  revalidatePath("/businesses");
  revalidatePath("/business/mine");
  return {};
}

// ---------- promotions ----------

export type PromotionInput = {
  businessId: string;
  title: string;
  body: string;
  kind?: string;
  startsAt?: string | null;
  endsAt?: string | null;
  status?: string;
  locale: string;
};

export async function createPromotion(
  input: PromotionInput,
  formData?: FormData,
): Promise<AuthResult & { promotionId?: string }> {
  const { supabase, user } = await currentUser();
  if (!user) return { error: "unauthenticated" };
  if (!input.title.trim() || !input.body.trim()) {
    return { error: "Title and body are required" };
  }
  const { data: biz } = await supabase
    .from("businesses")
    .select("id, owner_id")
    .eq("id", input.businessId)
    .maybeSingle();
  if (!biz || biz.owner_id !== user.id) return { error: "Forbidden" };

  let mediaPath: string | null = null;
  if (formData) {
    const up = await uploadImage(supabase, user.id, "promotions", formData);
    if (up.error) return { error: up.error };
    mediaPath = up.path ?? null;
  }

  const { data, error } = await supabase
    .from("promotions")
    .insert({
      business_id: input.businessId,
      title_i18n: { [input.locale]: input.title.trim() },
      body_i18n: { [input.locale]: input.body.trim() },
      kind: PROMO_KINDS.includes(input.kind ?? "") ? input.kind : "announcement",
      media_path: mediaPath,
      starts_at: input.startsAt || null,
      ends_at: input.endsAt || null,
      status: PROMO_STATUSES.includes(input.status ?? "") ? input.status! : "active",
    })
    .select("id")
    .single();
  if (error) return { error: error.message };

  revalidatePath("/promotions");
  return { promotionId: data.id as string };
}

export async function updatePromotion(
  promotionId: string,
  input: PromotionInput,
  formData?: FormData,
): Promise<AuthResult> {
  const { supabase, user } = await currentUser();
  if (!user) return { error: "unauthenticated" };
  if (!input.title.trim() || !input.body.trim()) {
    return { error: "Title and body are required" };
  }
  const { data: promo } = await supabase
    .from("promotions")
    .select("business_id, title_i18n, body_i18n, businesses(owner_id)")
    .eq("id", promotionId)
    .maybeSingle();
  const owner = (promo?.businesses as unknown as { owner_id: string | null } | null)
    ?.owner_id;
  if (!promo || owner !== user.id) return { error: "Forbidden" };

  const update: Record<string, unknown> = {
    title_i18n: mergeI18n(promo.title_i18n, input.title, input.locale),
    body_i18n: mergeI18n(promo.body_i18n, input.body, input.locale),
    kind: PROMO_KINDS.includes(input.kind ?? "") ? input.kind : "announcement",
    starts_at: input.startsAt || null,
    ends_at: input.endsAt || null,
    status: PROMO_STATUSES.includes(input.status ?? "") ? input.status : "active",
  };

  if (formData) {
    const up = await uploadImage(supabase, user.id, "promotions", formData);
    if (up.error) return { error: up.error };
    if (up.path) update.media_path = up.path;
  }

  const { error } = await supabase
    .from("promotions")
    .update(update)
    .eq("id", promotionId);
  if (error) return { error: error.message };

  revalidatePath("/promotions");
  return {};
}

export async function setPromotionStatus(
  promotionId: string,
  status: string,
): Promise<AuthResult> {
  const { supabase, user } = await currentUser();
  if (!user) return { error: "unauthenticated" };
  if (!PROMO_STATUSES.includes(status)) return { error: "Invalid status" };
  const { error } = await supabase
    .from("promotions")
    .update({ status })
    .eq("id", promotionId);
  if (error) return { error: error.message };
  revalidatePath("/promotions");
  return {};
}
