import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { Card } from "@/components/ui/card";
import { Select } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Pagination } from "@/components/features/community/Pagination";
import { AdminStatusActions } from "@/components/features/admin/StatusActions";
import { adminSetJobStatus } from "@/app/actions/admin";
import { getAdminJobs, ADMIN_PAGE_SIZE } from "@/lib/admin/queries";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("admin.jobsPage");
  return { title: t("title") };
}

const FILTERS = ["", "draft", "open", "paused", "closed", "removed"];
const OPTIONS = ["draft", "open", "paused", "closed", "removed"];

type SearchParams = Promise<{ status?: string; page?: string }>;

async function Body({ searchParams }: { searchParams: SearchParams }) {
  const t = await getTranslations("admin.jobsPage");
  const tj = await getTranslations("jobs");
  const tc = await getTranslations("admin.common");
  const ts = await getTranslations("admin.status");
  const ta = await getTranslations("admin.actions");
  const sp = await searchParams;
  const page = Math.max(1, parseInt(sp.page ?? "1", 10) || 1);
  const { items, total } = await getAdminJobs(sp.status || undefined, page);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">{t("title")}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{t("subtitle")}</p>
      </div>
      <form method="get" className="flex gap-2">
        <Select name="status" defaultValue={sp.status ?? ""} className="w-44">
          {FILTERS.map((s) => (
            <option key={s} value={s}>
              {s ? ts(s) : tc("all")}
            </option>
          ))}
        </Select>
        <Button type="submit" variant="outline">
          {tc("search")}
        </Button>
      </form>
      {items.length === 0 ? (
        <p className="py-8 text-center text-sm text-muted-foreground">
          {t("empty")}
        </p>
      ) : (
        <Card className="overflow-x-auto p-0">
          <table className="w-full min-w-[860px] text-sm">
            <thead>
              <tr className="border-b border-border text-left text-xs uppercase tracking-wide text-muted-foreground">
                <th className="px-4 py-3 font-medium">{t("title_col")}</th>
                <th className="px-4 py-3 font-medium">{t("company")}</th>
                <th className="px-4 py-3 font-medium">{t("type")}</th>
                <th className="px-4 py-3 font-medium">{t("mode")}</th>
                <th className="px-4 py-3 font-medium">{t("location")}</th>
                <th className="px-4 py-3 font-medium">{t("created")}</th>
                <th className="px-4 py-3 font-medium">{tc("actions")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {items.map((j) => (
                <tr key={j.id}>
                  <td className="px-4 py-3 font-medium text-foreground">
                    {j.title}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {j.companyName || "—"}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {tj(`type.${j.type}`)}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {tj(`workMode.${j.workMode}`)}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {j.location || "—"}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {new Date(j.createdAt).toLocaleDateString("en-GB")}
                  </td>
                  <td className="px-4 py-3">
                    <AdminStatusActions
                      entityId={j.id}
                      status={j.status}
                      options={OPTIONS.map((s) => ({
                        value: s,
                        label: ta(s),
                      }))}
                      action={adminSetJobStatus}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
      <Pagination
        page={page}
        total={total}
        pageSize={ADMIN_PAGE_SIZE}
        basePath="/admin/jobs"
        params={{ status: sp.status }}
      />
    </div>
  );
}

export default function AdminJobsPage({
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
