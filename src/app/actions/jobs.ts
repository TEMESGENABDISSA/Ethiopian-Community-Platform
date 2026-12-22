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

async function mergeI18n(
  supabase: ReturnType<typeof createClient> extends Promise<infer T> ? T : never,
  table: string,
  idCol: string,
  id: string,
  column: string,
  text: string,
  locale: string,
) {
  const { data: row } = (await supabase
    .from(table)
    .select(column)
    .eq(idCol, id)
    .maybeSingle()) as { data: Record<string, unknown> | null };
  const existing = ((row?.[column] as Record<string, string>) ?? {}) as Record<
    string,
    string
  >;
  return { ...existing, ...(text.trim() ? { [locale]: text.trim() } : {}) };
}

// ---------- companies ----------

export async function createCompany(input: {
  name: string;
  website?: string;
  description?: string;
  locale: string;
}): Promise<AuthResult & { companyId?: string }> {
  const { supabase, user } = await currentUser();
  if (!user) return { error: "unauthenticated" };
  if (!input.name.trim()) return { error: "Company name is required" };

  const slug =
    input.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") +
    "-" +
    crypto.randomUUID().slice(0, 6);

  const { data: company, error } = await supabase
    .from("companies")
    .insert({
      name_i18n: { [input.locale]: input.name.trim() },
      slug,
      website: input.website?.trim() || null,
      description_i18n: i18n(input.description ?? "", input.locale),
      owner_id: user.id,
      status: "unverified",
    })
    .select("id")
    .single();
  if (error) return { error: error.message };

  const { error: mErr } = await supabase.from("company_memberships").insert({
    company_id: company.id,
    user_id: user.id,
    role: "owner",
    status: "active",
  });
  if (mErr) return { error: mErr.message };

  revalidatePath("/employer");
  return { companyId: company.id as string };
}

// ---------- candidate profile ----------

export async function saveCandidateProfile(input: {
  headline: string;
  skills: string[];
  experience: string;
  visibility: string;
  locale: string;
}): Promise<AuthResult> {
  const { supabase, user } = await currentUser();
  if (!user) return { error: "unauthenticated" };

  const { error } = await supabase.from("candidate_profiles").upsert(
    {
      user_id: user.id,
      headline_i18n: i18n(input.headline, input.locale),
      skills: input.skills.map((s) => s.trim()).filter(Boolean),
      experience_i18n: i18n(input.experience, input.locale),
      visibility: ["private", "members", "public"].includes(input.visibility)
        ? input.visibility
        : "private",
    },
    { onConflict: "user_id" },
  );
  if (error) return { error: error.message };
  revalidatePath("/candidate");
  return {};
}

const RESUME_TYPES = new Set([
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
]);
const MAX_RESUME = 10 * 1024 * 1024;

export async function uploadResume(formData: FormData): Promise<AuthResult> {
  const { supabase, user } = await currentUser();
  if (!user) return { error: "unauthenticated" };

  const file = formData.get("resume");
  if (!(file instanceof File) || file.size === 0) return { error: "No file" };
  if (!RESUME_TYPES.has(file.type)) return { error: "PDF or Word only" };
  if (file.size > MAX_RESUME) return { error: "Max 10MB" };

  const ext = file.name.split(".").pop()?.toLowerCase() ?? "pdf";
  const path = `${user.id}/resume.${ext}`;
  const { error: upErr } = await supabase.storage
    .from("resumes")
    .upload(path, file, { upsert: true });
  if (upErr) return { error: upErr.message };

  const { error } = await supabase.from("candidate_profiles").upsert(
    { user_id: user.id, resume_path: path },
    { onConflict: "user_id" },
  );
  if (error) return { error: error.message };
  revalidatePath("/candidate");
  return {};
}

export async function getResumeUrl(
  applicationId: string,
): Promise<{ url?: string; error?: string }> {
  const { supabase, user } = await currentUser();
  if (!user) return { error: "unauthenticated" };

  // caller must be the candidate or a member of the hiring company
  const { data: app } = await supabase
    .from("job_applications")
    .select("candidate_id, job_listings(company_id)")
    .eq("id", applicationId)
    .maybeSingle();
  if (!app) return { error: "Not found" };

  const companyId = (app.job_listings as unknown as { company_id: string } | null)
    ?.company_id;
  const isCandidate = app.candidate_id === user.id;
  let isEmployer = false;
  if (companyId) {
    const { data: m } = await supabase
      .from("company_memberships")
      .select("role")
      .eq("company_id", companyId)
      .eq("user_id", user.id)
      .eq("status", "active")
      .maybeSingle();
    isEmployer = Boolean(m);
  }
  if (!isCandidate && !isEmployer) return { error: "Forbidden" };

  const { data: cp } = await supabase
    .from("candidate_profiles")
    .select("resume_path")
    .eq("user_id", app.candidate_id as string)
    .maybeSingle();
  if (!cp?.resume_path) return { error: "No resume" };

  const { data, error } = await supabase.storage
    .from("resumes")
    .createSignedUrl(cp.resume_path as string, 3600);
  if (error) return { error: error.message };
  return { url: data.signedUrl };
}

// ---------- jobs ----------

export type JobInput = {
  companyId: string;
  title: string;
  description: string;
  requirements?: string;
  location?: string;
  type: string;
  workMode: string;
  salaryMin?: number | null;
  salaryMax?: number | null;
  salaryCurrency?: string;
  expiresAt?: string | null;
  status?: string;
  locale: string;
};

const JOB_TYPES = ["full_time", "part_time", "contract", "internship"];
const WORK_MODES = ["onsite", "remote", "hybrid"];
const JOB_STATUSES = ["draft", "open", "paused", "closed"];

async function assertCompanyMember(supabase: Awaited<ReturnType<typeof createClient>>, userId: string, companyId: string) {
  const { data } = await supabase
    .from("company_memberships")
    .select("role")
    .eq("company_id", companyId)
    .eq("user_id", userId)
    .eq("status", "active")
    .maybeSingle();
  return Boolean(data);
}

export async function createJob(input: JobInput): Promise<AuthResult & { jobId?: string }> {
  const { supabase, user } = await currentUser();
  if (!user) return { error: "unauthenticated" };
  if (!(await assertCompanyMember(supabase, user.id, input.companyId))) {
    return { error: "Forbidden" };
  }
  if (!input.title.trim() || !input.description.trim()) {
    return { error: "Title and description are required" };
  }

  const status = JOB_STATUSES.includes(input.status ?? "") ? input.status! : "open";
  const { data, error } = await supabase
    .from("job_listings")
    .insert({
      company_id: input.companyId,
      posted_by: user.id,
      title_i18n: { [input.locale]: input.title.trim() },
      description_i18n: { [input.locale]: input.description.trim() },
      requirements_i18n: i18n(input.requirements ?? "", input.locale),
      location_i18n: i18n(input.location ?? "", input.locale),
      type: JOB_TYPES.includes(input.type) ? input.type : "full_time",
      work_mode: WORK_MODES.includes(input.workMode) ? input.workMode : "onsite",
      salary_min: input.salaryMin ?? null,
      salary_max: input.salaryMax ?? null,
      salary_currency: input.salaryCurrency ?? "USD",
      expires_at: input.expiresAt || null,
      status,
    })
    .select("id")
    .single();
  if (error) return { error: error.message };

  revalidatePath("/jobs");
  revalidatePath("/employer");
  return { jobId: data.id as string };
}

export async function updateJob(
  jobId: string,
  input: JobInput,
): Promise<AuthResult> {
  const { supabase, user } = await currentUser();
  if (!user) return { error: "unauthenticated" };
  if (!(await assertCompanyMember(supabase, user.id, input.companyId))) {
    return { error: "Forbidden" };
  }

  const { error } = await supabase
    .from("job_listings")
    .update({
      title_i18n: await mergeI18n(supabase, "job_listings", "id", jobId, "title_i18n", input.title, input.locale),
      description_i18n: await mergeI18n(supabase, "job_listings", "id", jobId, "description_i18n", input.description, input.locale),
      requirements_i18n: await mergeI18n(supabase, "job_listings", "id", jobId, "requirements_i18n", input.requirements ?? "", input.locale),
      location_i18n: await mergeI18n(supabase, "job_listings", "id", jobId, "location_i18n", input.location ?? "", input.locale),
      type: JOB_TYPES.includes(input.type) ? input.type : "full_time",
      work_mode: WORK_MODES.includes(input.workMode) ? input.workMode : "onsite",
      salary_min: input.salaryMin ?? null,
      salary_max: input.salaryMax ?? null,
      salary_currency: input.salaryCurrency ?? "USD",
      expires_at: input.expiresAt || null,
      status: JOB_STATUSES.includes(input.status ?? "") ? input.status : "open",
    })
    .eq("id", jobId)
    .eq("company_id", input.companyId);
  if (error) return { error: error.message };

  revalidatePath(`/jobs/${jobId}`);
  revalidatePath("/jobs");
  revalidatePath("/employer");
  return {};
}

export async function setJobStatus(
  jobId: string,
  status: string,
): Promise<AuthResult> {
  const { supabase, user } = await currentUser();
  if (!user) return { error: "unauthenticated" };
  if (!["draft", "open", "paused", "closed"].includes(status)) {
    return { error: "Invalid status" };
  }
  const { error } = await supabase
    .from("job_listings")
    .update({ status })
    .eq("id", jobId);
  if (error) return { error: error.message };
  revalidatePath(`/jobs/${jobId}`);
  revalidatePath("/jobs");
  revalidatePath("/employer");
  return {};
}

// ---------- applications ----------

export async function applyToJob(input: {
  jobId: string;
  coverNote?: string;
  locale: string;
}): Promise<AuthResult> {
  const { supabase, user } = await currentUser();
  if (!user) return { error: "unauthenticated" };

  const { data: job } = await supabase
    .from("job_listings")
    .select("id, status")
    .eq("id", input.jobId)
    .maybeSingle();
  if (!job || job.status !== "open") return { error: "Job not available" };

  const { error } = await supabase.from("job_applications").insert({
    job_id: input.jobId,
    candidate_id: user.id,
    cover_note_i18n: i18n(input.coverNote ?? "", input.locale),
    status: "submitted",
  });
  if (error) {
    return {
      error: error.message.includes("duplicate")
        ? "You have already applied to this job"
        : error.message,
    };
  }
  revalidatePath(`/jobs/${input.jobId}`);
  revalidatePath("/jobs/applications");
  return {};
}

export async function withdrawApplication(
  applicationId: string,
): Promise<AuthResult> {
  const { supabase, user } = await currentUser();
  if (!user) return { error: "unauthenticated" };
  const { error } = await supabase
    .from("job_applications")
    .update({ status: "withdrawn" })
    .eq("id", applicationId)
    .eq("candidate_id", user.id)
    .in("status", ["submitted", "reviewing", "shortlisted"]);
  if (error) return { error: error.message };
  revalidatePath("/jobs/applications");
  return {};
}

const COMPANY_APP_STATUSES = [
  "reviewing",
  "shortlisted",
  "rejected",
  "hired",
];

export async function updateApplicationStatus(input: {
  applicationId: string;
  status: string;
}): Promise<AuthResult> {
  const { supabase, user } = await currentUser();
  if (!user) return { error: "unauthenticated" };
  if (!COMPANY_APP_STATUSES.includes(input.status)) {
    return { error: "Invalid status" };
  }
  const { error } = await supabase
    .from("job_applications")
    .update({ status: input.status })
    .eq("id", input.applicationId);
  if (error) return { error: error.message };
  revalidatePath("/employer");
  return {};
}

export async function recordHire(input: {
  applicationId: string;
  roleTitle: string;
  startDate?: string;
  locale: string;
}): Promise<AuthResult> {
  const { supabase, user } = await currentUser();
  if (!user) return { error: "unauthenticated" };
  if (!input.roleTitle.trim()) return { error: "Role title is required" };

  const { data: app } = await supabase
    .from("job_applications")
    .select("id, candidate_id, job_id, job_listings(company_id)")
    .eq("id", input.applicationId)
    .maybeSingle();
  if (!app) return { error: "Application not found" };

  const companyId = (app.job_listings as unknown as { company_id: string } | null)
    ?.company_id;
  if (!companyId || !(await assertCompanyMember(supabase, user.id, companyId))) {
    return { error: "Forbidden" };
  }

  const { error: hErr } = await supabase.from("hiring_records").insert({
    company_id: companyId,
    candidate_id: app.candidate_id,
    job_id: app.job_id,
    role_title_i18n: { [input.locale]: input.roleTitle.trim() },
    start_date: input.startDate || null,
    verified_by: user.id,
  });
  if (hErr) return { error: hErr.message };

  const { error } = await supabase
    .from("job_applications")
    .update({ status: "hired" })
    .eq("id", input.applicationId);
  if (error) return { error: error.message };

  revalidatePath("/employer");
  return {};
}

// ---------- saved jobs ----------

export async function toggleSavedJob(jobId: string): Promise<AuthResult & { saved?: boolean }> {
  const { supabase, user } = await currentUser();
  if (!user) return { error: "unauthenticated" };

  const { data: existing } = await supabase
    .from("saved_jobs")
    .select("job_id")
    .eq("user_id", user.id)
    .eq("job_id", jobId)
    .maybeSingle();

  if (existing) {
    const { error } = await supabase
      .from("saved_jobs")
      .delete()
      .eq("user_id", user.id)
      .eq("job_id", jobId);
    if (error) return { error: error.message };
    revalidatePath("/jobs");
    return { saved: false };
  }
  const { error } = await supabase
    .from("saved_jobs")
    .insert({ user_id: user.id, job_id: jobId });
  if (error) return { error: error.message };
  revalidatePath("/jobs");
  return { saved: true };
}
