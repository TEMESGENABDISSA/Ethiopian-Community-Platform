import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, getLocale } from "next-intl/server";
import { Suspense } from "react";
import { PageHero } from "@/components/features/PageHero";
import { ModerationButtons } from "@/components/features/community/ModerationButtons";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { requireUser, hasAnyRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { pickI18n, type I18n } from "@/lib/community/i18n";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("moderation");
  return { title: t("title") };
}

type Report = {
  id: string;
  targetType: string;
  targetId: string;
  reason: string;
  details: string | null;
  status: string;
  createdAt: string;
  preview: string;
};

async function fetchReports(): Promise<Report[]> {
  const supabase = await createClient();
  const locale = await getLocale();
  const { data } = await supabase
    .from("content_reports")
    .select("id, target_type, target_id, reason, details, status, created_at")
    .in("status", ["open", "reviewing", "escalated"])
    .order("created_at", { ascending: false })
    .limit(100);

  const reports = (data ?? []) as {
    id: string;
    target_type: string;
    target_id: string;
    reason: string;
    details: string | null;
    status: string;
    created_at: string;
  }[];

  const postIds = reports.filter((r) => r.target_type === "post").map((r) => r.target_id);
  const commentIds = reports.filter((r) => r.target_type === "comment").map((r) => r.target_id);

  const [postsRes, commentsRes] = await Promise.all([
    postIds.length
      ? supabase.from("posts").select("id, title_i18n, body_i18n").in("id", postIds)
      : Promise.resolve({ data: [] }),
    commentIds.length
      ? supabase.from("comments").select("id, body_i18n").in("id", commentIds)
      : Promise.resolve({ data: [] }),
  ]);

  const postMap = new Map(
    (postsRes.data ?? []).map((p) => [
      p.id as string,
      `${pickI18n(p.title_i18n as I18n, locale)} ${pickI18n(p.body_i18n as I18n, locale)}`.trim(),
    ]),
  );
  const commentMap = new Map(
    (commentsRes.data ?? []).map((c) => [
      c.id as string,
      pickI18n(c.body_i18n as I18n, locale),
    ]),
  );

  return reports.map((r) => ({
    id: r.id,
    targetType: r.target_type,
    targetId: r.target_id,
    reason: r.reason,
    details: r.details,
    status: r.status,
    createdAt: r.created_at,
    preview:
      (r.target_type === "post" ? postMap.get(r.target_id) : undefined) ??
      (r.target_type === "comment" ? commentMap.get(r.target_id) : undefined) ??
      "",
  }));
}

async function ModerationBody() {
  const t = await getTranslations("moderation");
  const reports = await fetchReports();

  return (
    <section className="mx-auto w-full max-w-4xl px-4 py-10 sm:px-6">
      {reports.length === 0 ? (
        <p className="text-center text-sm text-muted-foreground">{t("empty")}</p>
      ) : (
        <ul className="space-y-4">
          {reports.map((r) => (
            <li key={r.id}>
              <Card className="p-5">
                <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                  <Badge variant="secondary">{t(`targetType.${r.targetType}`)}</Badge>
                  <Badge variant="outline">{t(`statusLabel.${r.status}`)}</Badge>
                  <span>{t("reason")}: {r.reason}</span>
                  <span>· {new Date(r.createdAt).toLocaleString()}</span>
                </div>
                {r.preview && (
                  <p className="mt-2 line-clamp-3 text-sm text-foreground">
                    {r.preview}
                  </p>
                )}
                {r.details && (
                  <p className="mt-1 text-xs text-muted-foreground">
                    {r.details}
                  </p>
                )}
                <div className="mt-4">
                  <ModerationButtons reportId={r.id} />
                </div>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export default async function ModerationPage() {
  const user = await requireUser("/moderation");
  const allowed = await hasAnyRole(user.id, ["moderator", "admin"]);
  if (!allowed) notFound();

  const t = await getTranslations("moderation");
  return (
    <>
      <PageHero title={t("title")} subtitle={t("subtitle")} />
      <Suspense
        fallback={<div className="h-64 animate-pulse bg-accent/40" aria-hidden="true" />}
      >
        <ModerationBody />
      </Suspense>
    </>
  );
}
