import { createClient } from "@/lib/supabase/server";
import { getLocale } from "next-intl/server";
import { pickI18n, type I18n } from "@/lib/community/i18n";
import { sanitizeSearch } from "@/lib/search";

export const JOBS_PAGE_SIZE = 12;

export type Job = {
  id: string;
  companyId: string;
  companyName: string;
  companySlug: string;
  title: string;
  description: string;
  location: string;
  requirements: string;
  type: string;
  workMode: string;
  salaryMin: number | null;
  salaryMax: number | null;
  salaryCurrency: string;
  status: string;
  expiresAt: string | null;
  createdAt: string;
  isSaved: boolean;
  hasApplied: boolean;
};

export type Company = {
  id: string;
  name: string;
  slug: string;
  website: string | null;
  description: string;
  status: string;
  logoUrl: string | null;
  myRole: string | null;
};

export type CandidateProfile = {
  headline: string;
  skills: string[];
  experience: string;
  resumePath: string | null;
  visibility: string;
};

export type Application = {
  id: string;
  jobId: string;
  jobTitle: string;
  companyName: string;
  status: string;
  coverNote: string;
  createdAt: string;
  candidateId?: string;
  candidateName?: string | null;
  candidateHeadline?: string;
  candidateSkills?: string[];
  candidateResumePath?: string | null;
};

type Row = Record<string, unknown>;

function companyEmbed(row: Row) {
  return row.companies as unknown as {
    id: string;
    slug: string;
    name_i18n: I18n;
    status?: string;
  } | null;
}

export async function getJobs(opts: {
  q?: string;
  type?: string;
  workMode?: string;
  savedOnly?: boolean;
  page?: number;
}): Promise<{ items: Job[]; total: number }> {
  const supabase = await createClient();
  const locale = await getLocale();
  const page = Math.max(1, opts.page ?? 1);

  const {
    data: { user },
  } = await supabase.auth.getUser();

  let jobIds: string[] | null = null;
  if (opts.savedOnly) {
    if (!user) return { items: [], total: 0 };
    const { data: saved } = await supabase
      .from("saved_jobs")
      .select("job_id")
      .eq("user_id", user.id);
    jobIds = (saved ?? []).map((s) => s.job_id as string);
    if (jobIds.length === 0) return { items: [], total: 0 };
  }

  let query = supabase
    .from("job_listings")
    .select(
      "id, company_id, title_i18n, description_i18n, location_i18n, requirements_i18n, type, work_mode, salary_min, salary_max, salary_currency, status, expires_at, created_at, companies(id, slug, name_i18n, status)",
      { count: "exact" },
    )
    .eq("status", "open")
    .order("created_at", { ascending: false })
    .range((page - 1) * JOBS_PAGE_SIZE, page * JOBS_PAGE_SIZE - 1);

  if (jobIds) query = query.in("id", jobIds);
  if (opts.type) query = query.eq("type", opts.type);
  if (opts.workMode) query = query.eq("work_mode", opts.workMode);
  const q = sanitizeSearch(opts.q);
  if (q) {
    query = query.or(
      `title_i18n->>en.ilike.%${q}%,title_i18n->>am.ilike.%${q}%,description_i18n->>en.ilike.%${q}%`,
    );
  }

  const { data, count, error } = await query;
  if (error) return { items: [], total: 0 };

  // saved + applied flags for the viewer
  const ids = (data ?? []).map((r) => r.id as string);
  const [savedRes, appliedRes] = user
    ? await Promise.all([
        supabase.from("saved_jobs").select("job_id").eq("user_id", user.id).in("job_id", ids.length ? ids : ["00000000-0000-0000-0000-000000000000"]),
        supabase.from("job_applications").select("job_id").eq("candidate_id", user.id).in("job_id", ids.length ? ids : ["00000000-0000-0000-0000-000000000000"]),
      ])
    : [{ data: [] }, { data: [] }];
  const savedSet = new Set((savedRes.data ?? []).map((s) => s.job_id as string));
  const appliedSet = new Set((appliedRes.data ?? []).map((s) => s.job_id as string));

  const items = (data ?? []).map((row) => {
    const c = companyEmbed(row);
    return {
      id: row.id as string,
      companyId: (row.company_id as string) ?? c?.id ?? "",
      companyName: pickI18n(c?.name_i18n, locale),
      companySlug: c?.slug ?? "",
      title: pickI18n(row.title_i18n as I18n, locale),
      description: pickI18n(row.description_i18n as I18n, locale),
      location: pickI18n(row.location_i18n as I18n, locale),
      requirements: pickI18n(row.requirements_i18n as I18n, locale),
      type: row.type as string,
      workMode: row.work_mode as string,
      salaryMin: row.salary_min as number | null,
      salaryMax: row.salary_max as number | null,
      salaryCurrency: (row.salary_currency as string) ?? "USD",
      status: row.status as string,
      expiresAt: row.expires_at as string | null,
      createdAt: row.created_at as string,
      isSaved: savedSet.has(row.id as string),
      hasApplied: appliedSet.has(row.id as string),
    } satisfies Job;
  });

  return { items, total: count ?? 0 };
}

export async function getJob(id: string) {
  const supabase = await createClient();
  const locale = await getLocale();

  const { data } = await supabase
    .from("job_listings")
    .select(
      "id, company_id, posted_by, title_i18n, description_i18n, location_i18n, requirements_i18n, type, work_mode, salary_min, salary_max, salary_currency, status, expires_at, created_at, companies(id, slug, name_i18n, website, description_i18n, status, logo_path)",
    )
    .eq("id", id)
    .maybeSingle();
  if (!data) return null;

  const companyRaw = data.companies as unknown as Row | null;

  const {
    data: { user },
  } = await supabase.auth.getUser();

  let isSaved = false;
  let hasApplied = false;
  let myCompanyRole: string | null = null;
  if (user) {
    const [savedRes, appRes, memberRes] = await Promise.all([
      supabase.from("saved_jobs").select("job_id").eq("user_id", user.id).eq("job_id", id).maybeSingle(),
      supabase.from("job_applications").select("id").eq("candidate_id", user.id).eq("job_id", id).maybeSingle(),
      supabase
        .from("company_memberships")
        .select("role")
        .eq("company_id", data.company_id as string)
        .eq("user_id", user.id)
        .eq("status", "active")
        .maybeSingle(),
    ]);
    isSaved = Boolean(savedRes.data);
    hasApplied = Boolean(appRes.data);
    myCompanyRole = (memberRes.data?.role as string) ?? null;
  }

  return {
    id: data.id as string,
    companyId: data.company_id as string,
    postedBy: data.posted_by as string | null,
    title: pickI18n(data.title_i18n as I18n, locale),
    description: pickI18n(data.description_i18n as I18n, locale),
    location: pickI18n(data.location_i18n as I18n, locale),
    requirements: pickI18n(data.requirements_i18n as I18n, locale),
    type: data.type as string,
    workMode: data.work_mode as string,
    salaryMin: data.salary_min as number | null,
    salaryMax: data.salary_max as number | null,
    salaryCurrency: (data.salary_currency as string) ?? "USD",
    status: data.status as string,
    expiresAt: data.expires_at as string | null,
    createdAt: data.created_at as string,
    isSaved,
    hasApplied,
    viewerId: user?.id ?? null,
    canManage: myCompanyRole !== null,
    company: {
      id: (companyRaw?.id as string) ?? (data.company_id as string),
      slug: (companyRaw?.slug as string) ?? "",
      name: pickI18n(companyRaw?.name_i18n as I18n, locale),
      website: (companyRaw?.website as string | null) ?? null,
      description: pickI18n(companyRaw?.description_i18n as I18n, locale),
      logoUrl: (companyRaw?.logo_path as string | null) ?? null,
    },
  };
}

export async function getMyCompanies(userId: string): Promise<
  { id: string; name: string; slug: string; myRole: string }[]
> {
  const supabase = await createClient();
  const locale = await getLocale();
  const { data: owned } = await supabase
    .from("companies")
    .select("id, slug, name_i18n, owner_id")
    .or(`owner_id.eq.${userId}`);
  const { data: memberships } = await supabase
    .from("company_memberships")
    .select("company_id, role, companies(id, slug, name_i18n)")
    .eq("user_id", userId)
    .eq("status", "active");

  const map = new Map<string, { id: string; name: string; slug: string; myRole: string }>();
  for (const m of memberships ?? []) {
    const co = m.companies as unknown as { id: string; slug: string; name_i18n: I18n } | null;
    if (co) {
      map.set(co.id, {
        id: co.id,
        name: pickI18n(co.name_i18n, locale),
        slug: co.slug,
        myRole: m.role as string,
      });
    }
  }
  for (const co of owned ?? []) {
    if (!map.has(co.id as string)) {
      map.set(co.id as string, {
        id: co.id as string,
        name: pickI18n(co.name_i18n as I18n, locale),
        slug: co.slug as string,
        myRole: "owner",
      });
    }
  }
  return [...map.values()];
}

export async function getCompanyJobs(companyId: string) {
  const supabase = await createClient();
  const locale = await getLocale();
  const { data } = await supabase
    .from("job_listings")
    .select("id, title_i18n, type, work_mode, status, created_at, expires_at")
    .eq("company_id", companyId)
    .order("created_at", { ascending: false });
  return (data ?? []).map((row) => ({
    id: row.id as string,
    title: pickI18n(row.title_i18n as I18n, locale),
    type: row.type as string,
    workMode: row.work_mode as string,
    status: row.status as string,
    expiresAt: row.expires_at as string | null,
    createdAt: row.created_at as string,
  }));
}

export async function getCompanies(page = 1) {
  const supabase = await createClient();
  const locale = await getLocale();
  const { data } = await supabase
    .from("companies")
    .select("id, slug, name_i18n, website, description_i18n, status, logo_path")
    .eq("status", "active")
    .order("created_at", { ascending: false })
    .range((page - 1) * JOBS_PAGE_SIZE, page * JOBS_PAGE_SIZE - 1);
  return (data ?? []).map((row) => ({
    id: row.id as string,
    slug: row.slug as string,
    name: pickI18n(row.name_i18n as I18n, locale),
    website: row.website as string | null,
    description: pickI18n(row.description_i18n as I18n, locale),
    status: row.status as string,
    logoUrl: row.logo_path as string | null,
  }));
}

export async function getCompanyBySlug(slug: string) {
  const supabase = await createClient();
  const locale = await getLocale();
  const { data } = await supabase
    .from("companies")
    .select("id, slug, name_i18n, website, description_i18n, status, logo_path, owner_id")
    .eq("slug", slug)
    .maybeSingle();
  if (!data) return null;
  return {
    id: data.id as string,
    slug: data.slug as string,
    name: pickI18n(data.name_i18n as I18n, locale),
    website: data.website as string | null,
    description: pickI18n(data.description_i18n as I18n, locale),
    status: data.status as string,
    logoUrl: data.logo_path as string | null,
    ownerId: data.owner_id as string | null,
  };
}

export async function getCandidateProfile(userId: string): Promise<CandidateProfile | null> {
  const supabase = await createClient();
  const locale = await getLocale();
  const { data } = await supabase
    .from("candidate_profiles")
    .select("headline_i18n, skills, experience_i18n, resume_path, visibility")
    .eq("user_id", userId)
    .maybeSingle();
  if (!data) return null;
  return {
    headline: pickI18n(data.headline_i18n as I18n, locale),
    skills: (data.skills as string[]) ?? [],
    experience: pickI18n(data.experience_i18n as I18n, locale),
    resumePath: data.resume_path as string | null,
    visibility: data.visibility as string,
  };
}

export async function getMyApplications(): Promise<Application[]> {
  const supabase = await createClient();
  const locale = await getLocale();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return [];

  const { data } = await supabase
    .from("job_applications")
    .select(
      "id, job_id, status, cover_note_i18n, created_at, job_listings(title_i18n, companies(name_i18n))",
    )
    .eq("candidate_id", user.id)
    .order("created_at", { ascending: false });

  return (data ?? []).map((row) => {
    const job = row.job_listings as unknown as {
      title_i18n: I18n;
      companies: { name_i18n: I18n } | null;
    } | null;
    return {
      id: row.id as string,
      jobId: row.job_id as string,
      jobTitle: pickI18n(job?.title_i18n, locale),
      companyName: pickI18n(job?.companies?.name_i18n, locale),
      status: row.status as string,
      coverNote: pickI18n(row.cover_note_i18n as I18n, locale),
      createdAt: row.created_at as string,
    };
  });
}

export async function getJobApplications(jobId: string): Promise<Application[]> {
  const supabase = await createClient();
  const locale = await getLocale();
  const { data } = await supabase
    .from("job_applications")
    .select(
      "id, candidate_id, status, cover_note_i18n, created_at, candidate_profiles(headline_i18n, skills, resume_path)",
    )
    .eq("job_id", jobId)
    .order("created_at", { ascending: false });

  const candidateIds = [...new Set((data ?? []).map((r) => r.candidate_id as string))];
  const { data: profiles } = candidateIds.length
    ? await supabase
        .from("public_profiles")
        .select("id, display_name, username")
        .in("id", candidateIds)
    : { data: [] };
  const profileMap = new Map(
    (profiles ?? []).map((p) => [
      p.id as string,
      { display_name: p.display_name as string | null, username: p.username as string | null },
    ]),
  );

  return (data ?? []).map((row) => {
    const cp = row.candidate_profiles as unknown as {
      headline_i18n: I18n;
      skills: string[];
      resume_path: string | null;
    } | null;
    const prof = profileMap.get(row.candidate_id as string) ?? null;
    return {
      id: row.id as string,
      jobId,
      jobTitle: "",
      companyName: "",
      status: row.status as string,
      coverNote: pickI18n(row.cover_note_i18n as I18n, locale),
      createdAt: row.created_at as string,
      candidateId: row.candidate_id as string,
      candidateName: prof?.display_name ?? prof?.username ?? null,
      candidateHeadline: pickI18n(cp?.headline_i18n, locale),
      candidateSkills: cp?.skills ?? [],
      candidateResumePath: cp?.resume_path ?? null,
    };
  });
}
