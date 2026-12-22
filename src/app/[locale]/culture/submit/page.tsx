import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { redirect } from "@/lib/i18n/navigation";
import { getLocale } from "next-intl/server";
import { createClient } from "@/lib/supabase/server";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Link } from "@/lib/i18n/navigation";
import { SubmissionForm } from "@/components/features/culture/SubmissionForm";
import {
  getCultureCategories,
  getMySubmissions,
} from "@/lib/culture/queries";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("culture");
  return { title: t("submitTitle") };
}

export default async function SubmitStoryPage() {
  const t = await getTranslations("culture");
  const locale = await getLocale();
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    redirect({ href: { pathname: "/login", query: { next: "/culture/submit" } }, locale });
  }

  const [categories, submissions] = await Promise.all([
    getCultureCategories(),
    getMySubmissions(),
  ]);

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6">
      <h1 className="text-2xl font-bold text-foreground">{t("submitTitle")}</h1>
      <p className="mt-2 text-sm text-muted-foreground">{t("submitSubtitle")}</p>

      <div className="mt-6">
        <SubmissionForm categories={categories} />
      </div>

      <section className="mt-10">
        <h2 className="text-lg font-semibold text-foreground">
          {t("mySubmissions")}
        </h2>
        {submissions.length === 0 ? (
          <p className="mt-3 text-sm text-muted-foreground">
            {t("noSubmissions")}
          </p>
        ) : (
          <ul className="mt-3 space-y-2">
            {submissions.map((s) => (
              <li key={s.id}>
                <Card className="flex flex-wrap items-center justify-between gap-2 p-4">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-foreground">
                      {s.title}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {t("submittedOn", {
                        date: new Date(s.createdAt).toLocaleDateString(locale, {
                          year: "numeric",
                          month: "short",
                          day: "numeric",
                        }),
                      })}
                      {s.reviewNote && ` · ${t("reviewNote")}: ${s.reviewNote}`}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge
                      variant={
                        s.status === "approved"
                          ? "success"
                          : s.status === "rejected"
                            ? "destructive"
                            : "secondary"
                      }
                    >
                      {s.status === "approved"
                        ? t("statusApproved")
                        : s.status === "rejected"
                          ? t("statusRejected")
                          : t("statusPending")}
                    </Badge>
                    {s.articleSlug && (
                      <Link
                        href={`/culture/${s.articleSlug}`}
                        className="text-xs font-medium text-primary hover:underline"
                      >
                        {t("viewArticle")}
                      </Link>
                    )}
                  </div>
                </Card>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
