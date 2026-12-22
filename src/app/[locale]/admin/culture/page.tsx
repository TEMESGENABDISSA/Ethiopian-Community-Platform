import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { Link } from "@/lib/i18n/navigation";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Select } from "@/components/ui/input";
import { Pagination } from "@/components/features/community/Pagination";
import { AdminStatusActions } from "@/components/features/admin/StatusActions";
import { CultureSubmissionActions } from "@/components/features/admin/CultureSubmissionActions";
import { FeatureToggle } from "@/components/features/admin/FeatureToggle";
import {
  adminSetArticleStatus,
} from "@/app/actions/culture";
import {
  getAdminSubmissions,
  getAdminArticles,
  ADMIN_CULTURE_PAGE_SIZE,
} from "@/lib/culture/queries";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("admin.culturePage");
  return { title: t("title") };
}

type SearchParams = Promise<{ sub?: string; art?: string; page?: string }>;

async function Body({ searchParams }: { searchParams: SearchParams }) {
  const t = await getTranslations("admin.culturePage");
  const tc = await getTranslations("admin.common");
  const ts = await getTranslations("admin.status");
  const sp = await searchParams;
  const page = Math.max(1, parseInt(sp.page ?? "1", 10) || 1);
  const [subs, arts] = await Promise.all([
    getAdminSubmissions(sp.sub || "pending", 1),
    getAdminArticles(sp.art || undefined, page),
  ]);

  const SUB_FILTERS = ["pending", "approved", "rejected", ""];
  const ART_FILTERS = ["", "draft", "pending", "published", "archived"];
  const ART_OPTIONS = ["draft", "pending", "published", "archived"];

  return (
    <div className="space-y-10">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-foreground">{t("title")}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{t("subtitle")}</p>
        </div>
        <Link
          href="/admin/culture/new"
          className={buttonVariants({ size: "sm" })}
        >
          {t("newArticle")}
        </Link>
      </div>

      <section>
        <h2 className="text-lg font-semibold text-foreground">
          {t("submissions")}
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          {t("submissionsSubtitle")}
        </p>
        <form method="get" className="mt-3 flex gap-2">
          {sp.art && <input type="hidden" name="art" value={sp.art} />}
          <Select name="sub" defaultValue={sp.sub ?? "pending"} className="w-44">
            {SUB_FILTERS.map((s) => (
              <option key={s} value={s}>
                {s ? ts(s) : tc("all")}
              </option>
            ))}
          </Select>
          <Button type="submit" variant="outline">
            {tc("search")}
          </Button>
        </form>
        {subs.items.length === 0 ? (
          <p className="mt-4 text-sm text-muted-foreground">
            {t("emptySubmissions")}
          </p>
        ) : (
          <div className="mt-4 space-y-3">
            {subs.items.map((s) => (
              <Card key={s.id} className="p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-medium text-foreground">{s.title}</p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {s.authorName} · {t("locale")}: {s.locale} ·{" "}
                      {s.categoryName} ·{" "}
                      {new Date(s.createdAt).toLocaleDateString("en-GB")}
                    </p>
                    <p className="mt-2 line-clamp-3 whitespace-pre-line text-sm text-muted-foreground">
                      {s.body}
                    </p>
                    {s.status !== "pending" && s.reviewNote && (
                      <p className="mt-2 text-xs text-muted-foreground">
                        {t("reviewNotePlaceholder")}: {s.reviewNote}
                      </p>
                    )}
                  </div>
                  {s.status === "pending" ? (
                    <CultureSubmissionActions id={s.id} />
                  ) : (
                    <Badge
                      variant={
                        s.status === "approved" ? "success" : "destructive"
                      }
                    >
                      {ts(s.status)}
                    </Badge>
                  )}
                </div>
              </Card>
            ))}
          </div>
        )}
      </section>

      <section>
        <h2 className="text-lg font-semibold text-foreground">
          {t("articles")}
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          {t("articlesSubtitle")}
        </p>
        <form method="get" className="mt-3 flex gap-2">
          {sp.sub && <input type="hidden" name="sub" value={sp.sub} />}
          <Select name="art" defaultValue={sp.art ?? ""} className="w-44">
            {ART_FILTERS.map((s) => (
              <option key={s} value={s}>
                {s ? ts(s) : tc("all")}
              </option>
            ))}
          </Select>
          <Button type="submit" variant="outline">
            {tc("search")}
          </Button>
        </form>
        {arts.items.length === 0 ? (
          <p className="mt-4 text-sm text-muted-foreground">
            {t("emptyArticles")}
          </p>
        ) : (
          <Card className="mt-4 overflow-x-auto p-0">
            <table className="w-full min-w-[820px] text-sm">
              <thead>
                <tr className="border-b border-border text-left text-xs uppercase tracking-wide text-muted-foreground">
                  <th className="px-4 py-3 font-medium">{t("colTitle")}</th>
                  <th className="px-4 py-3 font-medium">{t("colAuthor")}</th>
                  <th className="px-4 py-3 font-medium">{t("colCategory")}</th>
                  <th className="px-4 py-3 font-medium">{t("colStatus")}</th>
                  <th className="px-4 py-3 font-medium">{t("colPublished")}</th>
                  <th className="px-4 py-3 font-medium">{t("colViews")}</th>
                  <th className="px-4 py-3 font-medium">{t("colFeatured")}</th>
                  <th className="px-4 py-3 font-medium">{tc("actions")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {arts.items.map((a) => (
                  <tr key={a.id}>
                    <td className="px-4 py-3">
                      <Link
                        href={`/culture/${a.slug}`}
                        className="font-medium text-foreground hover:text-primary"
                      >
                        {a.title}
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {a.authorName}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {a.categoryName || "—"}
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant="secondary">{ts(a.status)}</Badge>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {a.publishedAt
                        ? new Date(a.publishedAt).toLocaleDateString("en-GB")
                        : "—"}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {a.viewCount}
                    </td>
                    <td className="px-4 py-3">
                      <FeatureToggle id={a.id} featured={a.featured} />
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1">
                        <Link
                          href={`/admin/culture/${a.id}/edit`}
                          className="text-xs font-medium text-primary hover:underline"
                        >
                          {t("editArticle")}
                        </Link>
                        <AdminStatusActions
                          entityId={a.id}
                          status={a.status}
                          options={ART_OPTIONS.map((s) => ({
                            value: s,
                            label: ts(s),
                          }))}
                          action={adminSetArticleStatus}
                          confirmKey="confirmDestructive"
                        />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        )}
        <Pagination
          page={page}
          total={arts.total}
          pageSize={ADMIN_CULTURE_PAGE_SIZE}
          basePath="/admin/culture"
          params={{ sub: sp.sub, art: sp.art }}
        />
      </section>
    </div>
  );
}

export default function AdminCulturePage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  return (
    <Suspense
      fallback={<div className="h-64 animate-pulse bg-accent/40" aria-hidden="true" />}
    >
      <Body searchParams={searchParams} />
    </Suspense>
  );
}
