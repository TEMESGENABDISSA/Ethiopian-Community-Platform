import { createClient } from "@/lib/supabase/server";
import { getLocale } from "next-intl/server";
import type { I18n } from "@/lib/community/i18n";
import { pickI18n } from "@/lib/community/i18n";
import { sanitizeSearch } from "@/lib/search";

export const ADMIN_PAGE_SIZE = 20;

type SupabaseClient = Awaited<ReturnType<typeof createClient>>;
type CountFilter = ReturnType<
  ReturnType<SupabaseClient["from"]>["select"]
>;

async function countRows(
  supabase: SupabaseClient,
  table: string,
  filter?: (q: CountFilter) => CountFilter,
) {
  let q = supabase
    .from(table)
    .select("id", { count: "exact", head: true }) as CountFilter;
  if (filter) q = filter(q);
  const { count } = await q;
  return count ?? 0;
}

export async function getAdminStats() {
  const supabase = await createClient();
  const now = new Date().toISOString();

  const [
    users,
    communities,
    jobs,
    events,
    businesses,
    openReports,
    pendingBusinesses,
    draftJobs,
  ] = await Promise.all([
    countRows(supabase, "profiles", (q) => q.is("deleted_at", null)),
    countRows(supabase, "communities", (q) => q.eq("status", "active")),
    countRows(supabase, "job_listings", (q) => q.eq("status", "open")),
    countRows(supabase, "events", (q) =>
      q.eq("status", "published").gte("starts_at", now),
    ),
    countRows(supabase, "businesses", (q) => q.eq("status", "active")),
    countRows(supabase, "content_reports", (q) =>
      q.in("status", ["open", "reviewing", "escalated"]),
    ),
    countRows(supabase, "businesses", (q) => q.eq("status", "pending")),
    countRows(supabase, "job_listings", (q) => q.eq("status", "draft")),
  ]);

  return {
    users,
    communities,
    jobs,
    events,
    businesses,
    openReports,
    pendingBusinesses,
    draftJobs,
  };
}

export async function getRecentActivity(limit = 10) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("audit_logs")
    .select("id, actor_id, action, entity_type, entity_id, created_at")
    .order("created_at", { ascending: false })
    .limit(limit);
  const rows = data ?? [];
  const actorIds = [
    ...new Set(rows.map((r) => r.actor_id as string | null).filter(Boolean)),
  ] as string[];
  const { data: actors } = actorIds.length
    ? await supabase
        .from("public_profiles")
        .select("id, display_name, username")
        .in("id", actorIds)
    : { data: [] };
  const names = new Map(
    (actors ?? []).map((a) => [
      a.id as string,
      (a.display_name as string) ?? (a.username as string) ?? "System",
    ]),
  );
  return rows.map((r) => ({
    id: Number(r.id),
    actor: r.actor_id ? (names.get(r.actor_id as string) ?? "System") : "System",
    action: r.action as string,
    entityType: r.entity_type as string | null,
    createdAt: r.created_at as string,
  }));
}

// ---------- users ----------

export type AdminUser = {
  id: string;
  name: string;
  username: string | null;
  cityName: string;
  accountType: string;
  verified: boolean;
  deleted: boolean;
  createdAt: string;
  roles: string[];
};

export async function searchAdminUsers(q0: string, page = 1) {
  const supabase = await createClient();
  const locale = await getLocale();
  const from = (page - 1) * ADMIN_PAGE_SIZE;

  let query = supabase
    .from("profiles")
    .select(
      "id, display_name, username, primary_city_id, account_type, is_verified, deleted_at, created_at, cities(name_i18n)",
      { count: "exact" },
    )
    .order("created_at", { ascending: false })
    .range(from, from + ADMIN_PAGE_SIZE - 1);
  const q = sanitizeSearch(q0);
  if (q) {
    query = query.or(`display_name.ilike.%${q}%,username.ilike.%${q}%`);
  }
  const { data, count } = await query;
  const rows = data ?? [];
  const ids = rows.map((r) => r.id as string);

  const { data: roleRows } = ids.length
    ? await supabase.from("user_roles").select("user_id, role").in("user_id", ids)
    : { data: [] };
  const rolesByUser = new Map<string, string[]>();
  for (const r of roleRows ?? []) {
    const uid = r.user_id as string;
    rolesByUser.set(uid, [...(rolesByUser.get(uid) ?? []), r.role as string]);
  }

  const items: AdminUser[] = rows.map((r) => {
    const city = r.cities as unknown as { name_i18n: I18n } | null;
    return {
      id: r.id as string,
      name:
        (r.display_name as string) ?? (r.username as string) ?? "Member",
      username: r.username as string | null,
      cityName: pickI18n(city?.name_i18n, locale),
      accountType: r.account_type as string,
      verified: r.is_verified as boolean,
      deleted: r.deleted_at != null,
      createdAt: r.created_at as string,
      roles: rolesByUser.get(r.id as string) ?? [],
    };
  });
  return { items, total: count ?? 0 };
}

// ---------- businesses ----------

export async function getAdminBusinesses(status?: string, page = 1) {
  const supabase = await createClient();
  const locale = await getLocale();
  const from = (page - 1) * ADMIN_PAGE_SIZE;
  let query = supabase
    .from("businesses")
    .select(
      "id, slug, name_i18n, status, phone, website, owner_id, created_at, cities(name_i18n), business_categories(name_i18n), public_profiles!businesses_owner_id_fkey(display_name, username)",
      { count: "exact" },
    )
    .order("created_at", { ascending: false })
    .range(from, from + ADMIN_PAGE_SIZE - 1);
  if (status) query = query.eq("status", status);
  const { data, count } = await query;

  const items = (data ?? []).map((b) => {
    const city = b.cities as unknown as { name_i18n: I18n } | null;
    const cat = b.business_categories as unknown as { name_i18n: I18n } | null;
    const owner = b.public_profiles as unknown as {
      display_name: string | null;
      username: string | null;
    } | null;
    return {
      id: b.id as string,
      slug: b.slug as string,
      name: pickI18n(b.name_i18n as I18n, locale),
      status: b.status as string,
      phone: b.phone as string | null,
      cityName: pickI18n(city?.name_i18n, locale),
      categoryName: pickI18n(cat?.name_i18n, locale),
      ownerName: owner?.display_name ?? owner?.username ?? null,
      createdAt: b.created_at as string,
    };
  });
  return { items, total: count ?? 0 };
}

// ---------- jobs ----------

export async function getAdminJobs(status?: string, page = 1) {
  const supabase = await createClient();
  const locale = await getLocale();
  const from = (page - 1) * ADMIN_PAGE_SIZE;
  let query = supabase
    .from("job_listings")
    .select(
      "id, title_i18n, status, type, work_mode, location_i18n, created_at, companies(name_i18n)",
      { count: "exact" },
    )
    .order("created_at", { ascending: false })
    .range(from, from + ADMIN_PAGE_SIZE - 1);
  if (status) query = query.eq("status", status);
  const { data, count } = await query;

  const items = (data ?? []).map((j) => {
    const company = j.companies as unknown as { name_i18n: I18n } | null;
    return {
      id: j.id as string,
      title: pickI18n(j.title_i18n as I18n, locale),
      status: j.status as string,
      type: j.type as string,
      workMode: j.work_mode as string,
      location: pickI18n(j.location_i18n as I18n, locale),
      companyName: pickI18n(company?.name_i18n, locale),
      createdAt: j.created_at as string,
    };
  });
  return { items, total: count ?? 0 };
}

// ---------- events ----------

export async function getAdminEvents(status?: string, page = 1) {
  const supabase = await createClient();
  const locale = await getLocale();
  const from = (page - 1) * ADMIN_PAGE_SIZE;
  let query = supabase
    .from("events")
    .select(
      "id, title_i18n, status, starts_at, venue_i18n, organizer_id, created_at, cities(name_i18n), public_profiles!events_organizer_id_fkey(display_name, username)",
      { count: "exact" },
    )
    .order("created_at", { ascending: false })
    .range(from, from + ADMIN_PAGE_SIZE - 1);
  if (status) query = query.eq("status", status);
  const { data, count } = await query;

  const items = (data ?? []).map((e) => {
    const city = e.cities as unknown as { name_i18n: I18n } | null;
    const org = e.public_profiles as unknown as {
      display_name: string | null;
      username: string | null;
    } | null;
    return {
      id: e.id as string,
      title: pickI18n(e.title_i18n as I18n, locale),
      status: e.status as string,
      startsAt: e.starts_at as string | null,
      venue: pickI18n(e.venue_i18n as I18n, locale),
      cityName: pickI18n(city?.name_i18n, locale),
      organizerName: org?.display_name ?? org?.username ?? null,
      createdAt: e.created_at as string,
    };
  });
  return { items, total: count ?? 0 };
}

// ---------- promotions ----------

export async function getAdminPromotions(status?: string, page = 1) {
  const supabase = await createClient();
  const locale = await getLocale();
  const from = (page - 1) * ADMIN_PAGE_SIZE;
  let query = supabase
    .from("promotions")
    .select(
      "id, title_i18n, kind, status, starts_at, ends_at, created_at, businesses(name_i18n, slug)",
      { count: "exact" },
    )
    .order("created_at", { ascending: false })
    .range(from, from + ADMIN_PAGE_SIZE - 1);
  if (status) query = query.eq("status", status);
  const { data, count } = await query;

  const items = (data ?? []).map((p) => {
    const b = p.businesses as unknown as { name_i18n: I18n; slug: string } | null;
    return {
      id: p.id as string,
      title: pickI18n(p.title_i18n as I18n, locale),
      kind: p.kind as string,
      status: p.status as string,
      startsAt: p.starts_at as string | null,
      endsAt: p.ends_at as string | null,
      businessName: pickI18n(b?.name_i18n, locale),
      businessSlug: b?.slug ?? "",
      createdAt: p.created_at as string,
    };
  });
  return { items, total: count ?? 0 };
}

// ---------- communities ----------

export async function getAdminCommunities(status?: string, page = 1) {
  const supabase = await createClient();
  const locale = await getLocale();
  const from = (page - 1) * ADMIN_PAGE_SIZE;
  let query = supabase
    .from("communities")
    .select(
      "id, name_i18n, type, status, created_at, cities(name_i18n)",
      { count: "exact" },
    )
    .order("created_at", { ascending: false })
    .range(from, from + ADMIN_PAGE_SIZE - 1);
  if (status) query = query.eq("status", status);
  const { data, count } = await query;

  const ids = (data ?? []).map((c) => c.id as string);
  const { data: memberCounts } = ids.length
    ? await supabase
        .from("community_memberships")
        .select("community_id")
        .in("community_id", ids)
        .eq("status", "active")
    : { data: [] };
  const countMap = new Map<string, number>();
  for (const m of memberCounts ?? []) {
    const cid = m.community_id as string;
    countMap.set(cid, (countMap.get(cid) ?? 0) + 1);
  }

  const items = (data ?? []).map((c) => {
    const city = c.cities as unknown as { name_i18n: I18n } | null;
    return {
      id: c.id as string,
      name: pickI18n(c.name_i18n as I18n, locale),
      type: c.type as string,
      status: c.status as string,
      cityName: pickI18n(city?.name_i18n, locale),
      members: countMap.get(c.id as string) ?? 0,
      createdAt: c.created_at as string,
    };
  });
  return { items, total: count ?? 0 };
}

// ---------- roles & audit & settings ----------

export async function getAdminRoles() {
  const supabase = await createClient();
  const { data: userRoles } = await supabase
    .from("user_roles")
    .select("user_id, role, created_at, public_profiles!user_roles_user_id_fkey(display_name, username)")
    .order("created_at", { ascending: false })
    .limit(200);
  const { data: scopes } = await supabase
    .from("admin_roles")
    .select("user_id, scope, expires_at, created_at, public_profiles!admin_roles_user_id_fkey(display_name, username)")
    .order("created_at", { ascending: false })
    .limit(200);

  const profileOf = (v: unknown) => {
    const p = v as { display_name: string | null; username: string | null } | null;
    return p?.display_name ?? p?.username ?? "Unknown";
  };

  return {
    userRoles: (userRoles ?? []).map((r) => ({
      userId: r.user_id as string,
      role: r.role as string,
      userName: profileOf(r.public_profiles),
      createdAt: r.created_at as string,
    })),
    scopes: (scopes ?? []).map((r) => ({
      userId: r.user_id as string,
      scope: r.scope as string,
      userName: profileOf(r.public_profiles),
      expiresAt: r.expires_at as string | null,
      createdAt: r.created_at as string,
    })),
  };
}

export async function getAuditLogs(page = 1) {
  const supabase = await createClient();
  const from = (page - 1) * ADMIN_PAGE_SIZE;
  const { data, count } = await supabase
    .from("audit_logs")
    .select("id, actor_id, action, entity_type, entity_id, created_at", {
      count: "exact",
    })
    .order("created_at", { ascending: false })
    .range(from, from + ADMIN_PAGE_SIZE - 1);
  const rows = data ?? [];
  const actorIds = [
    ...new Set(rows.map((r) => r.actor_id as string | null).filter(Boolean)),
  ] as string[];
  const { data: actors } = actorIds.length
    ? await supabase
        .from("public_profiles")
        .select("id, display_name, username")
        .in("id", actorIds)
    : { data: [] };
  const names = new Map(
    (actors ?? []).map((a) => [
      a.id as string,
      (a.display_name as string) ?? (a.username as string) ?? "System",
    ]),
  );
  return {
    items: rows.map((r) => ({
      id: Number(r.id),
      actor: r.actor_id ? (names.get(r.actor_id as string) ?? "System") : "System",
      action: r.action as string,
      entityType: r.entity_type as string | null,
      entityId: r.entity_id as string | null,
      createdAt: r.created_at as string,
    })),
    total: count ?? 0,
  };
}

export async function getPlatformSettings() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("platform_settings")
    .select("key, value, updated_at")
    .order("key");
  return (data ?? []).map((s) => ({
    key: s.key as string,
    value: s.value,
    updatedAt: s.updated_at as string,
  }));
}
