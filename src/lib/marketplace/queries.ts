import { createClient } from "@/lib/supabase/server";
import { getLocale } from "next-intl/server";
import { pickI18n, type I18n } from "@/lib/community/i18n";
import { sanitizeSearch } from "@/lib/search";

export const MARKET_PAGE_SIZE = 12;

function publicUrl(supabase: Awaited<ReturnType<typeof createClient>>, bucket: string, path: string | null) {
  if (!path) return null;
  return supabase.storage.from(bucket).getPublicUrl(path).data.publicUrl;
}

// ---------- events ----------

export type EventItem = {
  id: string;
  title: string;
  description: string;
  venue: string;
  startsAt: string | null;
  endsAt: string | null;
  isOnline: boolean;
  capacity: number | null;
  status: string;
  coverUrl: string | null;
  categoryName: string;
  cityName: string;
  organizerName: string | null;
  registeredCount: number;
  viewerRegistered: boolean;
  viewerRegistration: string | null;
  isOrganizer: boolean;
};

export async function getEvents(opts: {
  q?: string;
  category?: string;
  city?: string;
  upcoming?: boolean;
  mine?: string; // organizer user id
  page?: number;
}): Promise<{ items: EventItem[]; total: number }> {
  const supabase = await createClient();
  const locale = await getLocale();
  const page = Math.max(1, opts.page ?? 1);

  let query = supabase
    .from("events")
    .select(
      "id, title_i18n, description_i18n, venue_i18n, starts_at, ends_at, is_online, capacity, status, cover_path, category_id, city_id, organizer_id, event_categories(name_i18n), cities(name_i18n), public_profiles!events_organizer_id_fkey(display_name, username)",
      { count: "exact" },
    )
    .order("starts_at", { ascending: true })
    .range((page - 1) * MARKET_PAGE_SIZE, page * MARKET_PAGE_SIZE - 1);

  if (opts.mine) {
    query = query.eq("organizer_id", opts.mine);
  } else {
    query = query.eq("status", "published");
    if (opts.upcoming !== false) {
      query = query.or("starts_at.is.null,starts_at.gte." + new Date().toISOString());
    }
  }
  if (opts.category) query = query.eq("category_id", opts.category);
  if (opts.city) query = query.eq("cities.slug", opts.city);
  const q = sanitizeSearch(opts.q);
  if (q) {
    query = query.or(
      `title_i18n->>en.ilike.%${q}%,title_i18n->>am.ilike.%${q}%,description_i18n->>en.ilike.%${q}%`,
    );
  }

  const { data, count, error } = await query;
  if (error) return { items: [], total: 0 };

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const ids = (data ?? []).map((r) => r.id as string);
  const [countRes, userRegRes] = await Promise.all([
    ids.length
      ? supabase
          .from("event_attendee_counts")
          .select("event_id, registered_count")
          .in("event_id", ids)
      : Promise.resolve({ data: [] }),
    user && ids.length
      ? supabase
          .from("event_registrations")
          .select("event_id, status")
          .eq("user_id", user.id)
          .in("event_id", ids)
          .in("status", ["registered", "waitlisted"])
      : Promise.resolve({ data: [] }),
  ]);

  const countMap = new Map<string, number>();
  for (const r of countRes.data ?? []) {
    countMap.set(r.event_id as string, Number(r.registered_count ?? 0));
  }
  const myReg = new Map(
    (userRegRes.data ?? []).map((r) => [r.event_id as string, r.status as string]),
  );

  const items = (data ?? []).map((row) => {
    const cat = row.event_categories as unknown as { name_i18n: I18n } | null;
    const city = row.cities as unknown as { name_i18n: I18n } | null;
    const org = row.public_profiles as unknown as { display_name: string | null; username: string | null } | null;
    return {
      id: row.id as string,
      title: pickI18n(row.title_i18n as I18n, locale),
      description: pickI18n(row.description_i18n as I18n, locale),
      venue: pickI18n(row.venue_i18n as I18n, locale),
      startsAt: row.starts_at as string | null,
      endsAt: row.ends_at as string | null,
      isOnline: row.is_online as boolean,
      capacity: row.capacity as number | null,
      status: row.status as string,
      coverUrl: publicUrl(supabase, "business-media", row.cover_path as string | null),
      categoryName: pickI18n(cat?.name_i18n, locale),
      cityName: pickI18n(city?.name_i18n, locale),
      organizerName: org?.display_name ?? org?.username ?? null,
      registeredCount: countMap.get(row.id as string) ?? 0,
      viewerRegistered: myReg.has(row.id as string),
      viewerRegistration: (myReg.get(row.id as string) as string | null) ?? null,
      isOrganizer: user !== null && row.organizer_id === user.id,
    } satisfies EventItem;
  });

  return { items, total: count ?? 0 };
}

export async function getEvent(id: string) {
  const supabase = await createClient();
  const locale = await getLocale();
  const { data } = await supabase
    .from("events")
    .select(
      "id, title_i18n, description_i18n, venue_i18n, starts_at, ends_at, is_online, capacity, status, cover_path, category_id, city_id, organizer_id, event_categories(name_i18n), cities(name_i18n), public_profiles!events_organizer_id_fkey(display_name, username)",
    )
    .eq("id", id)
    .maybeSingle();
  if (!data) return null;

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const [countRes, regRes] = await Promise.all([
    supabase
      .from("event_attendee_counts")
      .select("registered_count")
      .eq("event_id", id)
      .maybeSingle(),
    user
      ? supabase
          .from("event_registrations")
          .select("status")
          .eq("event_id", id)
          .eq("user_id", user.id)
          .maybeSingle()
      : Promise.resolve({ data: null }),
  ]);

  const cat = data.event_categories as unknown as { name_i18n: I18n } | null;
  const city = data.cities as unknown as { name_i18n: I18n } | null;
  const org = data.public_profiles as unknown as { display_name: string | null; username: string | null } | null;

  return {
    id: data.id as string,
    categoryId: data.category_id as string | null,
    cityId: data.city_id as string | null,
    organizerId: data.organizer_id as string | null,
    title: pickI18n(data.title_i18n as I18n, locale),
    description: pickI18n(data.description_i18n as I18n, locale),
    venue: pickI18n(data.venue_i18n as I18n, locale),
    startsAt: data.starts_at as string | null,
    endsAt: data.ends_at as string | null,
    isOnline: data.is_online as boolean,
    capacity: data.capacity as number | null,
    status: data.status as string,
    coverUrl: publicUrl(supabase, "business-media", data.cover_path as string | null),
    coverPath: data.cover_path as string | null,
    categoryName: pickI18n(cat?.name_i18n, locale),
    cityName: pickI18n(city?.name_i18n, locale),
    organizerName: org?.display_name ?? org?.username ?? null,
    registeredCount: Number(countRes.data?.registered_count ?? 0),
    viewerRegistration: (regRes.data?.status as string) ?? null,
    isOrganizer: user !== null && data.organizer_id === user.id,
    viewerId: user?.id ?? null,
  };
}

export async function getEventCategories() {
  const supabase = await createClient();
  const locale = await getLocale();
  const { data } = await supabase
    .from("event_categories")
    .select("id, slug, name_i18n")
    .order("name_i18n->>en");
  return (data ?? []).map((c) => ({
    id: c.id as string,
    slug: c.slug as string,
    name: pickI18n(c.name_i18n as I18n, locale),
  }));
}

export async function getEventAttendees(eventId: string) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("event_registrations")
    .select("id, user_id, status, created_at, public_profiles!event_registrations_user_id_fkey(display_name, username)")
    .eq("event_id", eventId)
    .order("created_at", { ascending: true });
  return (data ?? []).map((r) => {
    const p = r.public_profiles as unknown as { display_name: string | null; username: string | null } | null;
    return {
      id: r.id as string,
      userId: r.user_id as string,
      status: r.status as string,
      name: p?.display_name ?? p?.username ?? "Member",
      createdAt: r.created_at as string,
    };
  });
}

// ---------- businesses ----------

export type Business = {
  id: string;
  name: string;
  slug: string;
  description: string;
  phone: string | null;
  website: string | null;
  logoUrl: string | null;
  coverUrl: string | null;
  status: string;
  categoryName: string;
  cityName: string;
  isOwner: boolean;
};

export async function getBusinesses(opts: {
  q?: string;
  category?: string;
  city?: string;
  page?: number;
}): Promise<{ items: Business[]; total: number }> {
  const supabase = await createClient();
  const locale = await getLocale();
  const page = Math.max(1, opts.page ?? 1);

  let query = supabase
    .from("businesses")
    .select(
      "id, slug, name_i18n, description_i18n, phone, website, logo_path, cover_path, status, category_id, city_id, business_categories(name_i18n), cities(name_i18n)",
      { count: "exact" },
    )
    .eq("status", "active")
    .order("created_at", { ascending: false })
    .range((page - 1) * MARKET_PAGE_SIZE, page * MARKET_PAGE_SIZE - 1);

  if (opts.category) query = query.eq("category_id", opts.category);
  if (opts.city) query = query.eq("cities.slug", opts.city);
  const q = sanitizeSearch(opts.q);
  if (q) {
    query = query.or(
      `name_i18n->>en.ilike.%${q}%,name_i18n->>am.ilike.%${q}%,description_i18n->>en.ilike.%${q}%`,
    );
  }

  const { data, count, error } = await query;
  if (error) return { items: [], total: 0 };

  const {
    data: { user },
  } = await supabase.auth.getUser();
  const ownerIds = user
    ? ((await supabase.from("businesses").select("id").eq("owner_id", user.id)).data ?? []).map(
        (b) => b.id as string,
      )
    : [];
  const ownerSet = new Set(ownerIds);

  const items = (data ?? []).map((row) => {
    const cat = row.business_categories as unknown as { name_i18n: I18n } | null;
    const city = row.cities as unknown as { name_i18n: I18n } | null;
    return {
      id: row.id as string,
      name: pickI18n(row.name_i18n as I18n, locale),
      slug: row.slug as string,
      description: pickI18n(row.description_i18n as I18n, locale),
      phone: row.phone as string | null,
      website: row.website as string | null,
      logoUrl: publicUrl(supabase, "business-media", row.logo_path as string | null),
      coverUrl: publicUrl(supabase, "business-media", row.cover_path as string | null),
      status: row.status as string,
      categoryName: pickI18n(cat?.name_i18n, locale),
      cityName: pickI18n(city?.name_i18n, locale),
      isOwner: ownerSet.has(row.id as string),
    } satisfies Business;
  });

  return { items, total: count ?? 0 };
}

export async function getBusinessBySlug(slug: string) {
  const supabase = await createClient();
  const locale = await getLocale();
  const { data } = await supabase
    .from("businesses")
    .select(
      "id, slug, name_i18n, description_i18n, phone, website, logo_path, cover_path, status, category_id, city_id, owner_id, business_categories(name_i18n), cities(name_i18n)",
    )
    .eq("slug", slug)
    .maybeSingle();
  if (!data) return null;

  const cat = data.business_categories as unknown as { name_i18n: I18n } | null;
  const city = data.cities as unknown as { name_i18n: I18n } | null;
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return {
    id: data.id as string,
    slug: data.slug as string,
    name: pickI18n(data.name_i18n as I18n, locale),
    description: pickI18n(data.description_i18n as I18n, locale),
    phone: data.phone as string | null,
    website: data.website as string | null,
    logoUrl: publicUrl(supabase, "business-media", data.logo_path as string | null),
    coverUrl: publicUrl(supabase, "business-media", data.cover_path as string | null),
    status: data.status as string,
    categoryId: data.category_id as string | null,
    categoryName: pickI18n(cat?.name_i18n, locale),
    cityId: data.city_id as string | null,
    cityName: pickI18n(city?.name_i18n, locale),
    ownerId: data.owner_id as string | null,
    isOwner: user !== null && data.owner_id === user.id,
    viewerId: user?.id ?? null,
  };
}

export async function getMyBusinesses(userId: string) {
  const supabase = await createClient();
  const locale = await getLocale();
  const { data } = await supabase
    .from("businesses")
    .select("id, slug, name_i18n, status")
    .eq("owner_id", userId)
    .order("created_at", { ascending: false });
  return (data ?? []).map((b) => ({
    id: b.id as string,
    slug: b.slug as string,
    name: pickI18n(b.name_i18n as I18n, locale),
    status: b.status as string,
  }));
}

export async function getBusinessCategories() {
  const supabase = await createClient();
  const locale = await getLocale();
  const { data } = await supabase
    .from("business_categories")
    .select("id, slug, name_i18n")
    .order("name_i18n->>en");
  return (data ?? []).map((c) => ({
    id: c.id as string,
    slug: c.slug as string,
    name: pickI18n(c.name_i18n as I18n, locale),
  }));
}

export async function getCityOptions() {
  const supabase = await createClient();
  const locale = await getLocale();
  const { data } = await supabase
    .from("cities")
    .select("id, name_i18n")
    .eq("status", "active")
    .order("sort_order");
  return (data ?? []).map((c) => ({
    id: c.id as string,
    name: pickI18n(c.name_i18n as I18n, locale),
  }));
}

// ---------- promotions ----------

export type Promotion = {
  id: string;
  businessId: string;
  businessName: string;
  businessSlug: string;
  title: string;
  body: string;
  kind: string;
  mediaUrl: string | null;
  startsAt: string | null;
  endsAt: string | null;
  status: string;
  isOwner: boolean;
};

export async function getPromotions(opts: {
  businessId?: string;
  mine?: string; // owner user id
  page?: number;
}): Promise<{ items: Promotion[]; total: number }> {
  const supabase = await createClient();
  const locale = await getLocale();
  const page = Math.max(1, opts.page ?? 1);

  let query = supabase
    .from("promotions")
    .select(
      "id, business_id, title_i18n, body_i18n, media_path, kind, starts_at, ends_at, status, businesses(id, slug, name_i18n, owner_id)",
      { count: "exact" },
    )
    .order("created_at", { ascending: false })
    .range((page - 1) * MARKET_PAGE_SIZE, page * MARKET_PAGE_SIZE - 1);

  let bizIds: string[] | null = null;
  if (opts.mine) {
    const { data: biz } = await supabase
      .from("businesses")
      .select("id")
      .eq("owner_id", opts.mine);
    bizIds = (biz ?? []).map((b) => b.id as string);
    if (bizIds.length === 0) return { items: [], total: 0 };
    query = query.in("business_id", bizIds);
  } else {
    query = query
      .eq("status", "active")
      .or("starts_at.is.null,starts_at.lte." + new Date().toISOString())
      .or("ends_at.is.null,ends_at.gt." + new Date().toISOString());
    if (opts.businessId) query = query.eq("business_id", opts.businessId);
  }

  const { data, count, error } = await query;
  if (error) return { items: [], total: 0 };

  const items = (data ?? []).map((row) => {
    const b = row.businesses as unknown as {
      id: string;
      slug: string;
      name_i18n: I18n;
      owner_id: string | null;
    } | null;
    return {
      id: row.id as string,
      businessId: row.business_id as string,
      businessName: pickI18n(b?.name_i18n, locale),
      businessSlug: b?.slug ?? "",
      title: pickI18n(row.title_i18n as I18n, locale),
      body: pickI18n(row.body_i18n as I18n, locale),
      kind: row.kind as string,
      mediaUrl: publicUrl(supabase, "business-media", row.media_path as string | null),
      startsAt: row.starts_at as string | null,
      endsAt: row.ends_at as string | null,
      status: row.status as string,
      isOwner: opts.mine !== undefined && b?.owner_id === opts.mine,
    } satisfies Promotion;
  });

  return { items, total: count ?? 0 };
}

export async function getPromotion(id: string) {
  const supabase = await createClient();
  const locale = await getLocale();
  const { data } = await supabase
    .from("promotions")
    .select(
      "id, business_id, title_i18n, body_i18n, kind, starts_at, ends_at, status, businesses(id, slug, name_i18n, owner_id)",
    )
    .eq("id", id)
    .maybeSingle();
  if (!data) return null;

  const {
    data: { user },
  } = await supabase.auth.getUser();
  const b = data.businesses as unknown as {
    id: string;
    slug: string;
    name_i18n: I18n;
    owner_id: string | null;
  } | null;

  return {
    id: data.id as string,
    businessId: data.business_id as string,
    businessSlug: b?.slug ?? "",
    businessName: pickI18n(b?.name_i18n, locale),
    title: pickI18n(data.title_i18n as I18n, locale),
    body: pickI18n(data.body_i18n as I18n, locale),
    kind: data.kind as string,
    startsAt: data.starts_at as string | null,
    endsAt: data.ends_at as string | null,
    status: data.status as string,
    isOwner: user !== null && b?.owner_id === user.id,
  };
}
