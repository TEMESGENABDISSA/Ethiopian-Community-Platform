import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { Card } from "@/components/ui/card";
import { Select } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Pagination } from "@/components/features/community/Pagination";
import { AdminStatusActions } from "@/components/features/admin/StatusActions";
import { adminSetPromotionStatus } from "@/app/actions/admin";
import { getAdminPromotions, ADMIN_PAGE_SIZE } from "@/lib/admin/queries";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("admin.promotionsPage");
  return { title: t("title") };
}

const FILTERS = ["", "draft", "active", "paused", "ended"];
const OPTIONS = ["draft", "active", "paused", "ended"];

type SearchParams = Promise<{ status?: string; page?: string }>;

async function Body({ searchParams }: { searchParams: SearchParams }) {
  const t = await getTranslations("admin.promotionsPage");
  const tp = await getTranslations("promotions");
  const tc = await getTranslations("admin.common");
  const ts = await getTranslations("admin.status");
  const ta = await getTranslations("admin.actions");
  const sp = await searchParams;
  const page = Math.max(1, parseInt(sp.page ?? "1", 10) || 1);
  const { items, total } = await getAdminPromotions(sp.status || undefined, page);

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
                <th className="px-4 py-3 font-medium">{t("business")}</th>
                <th className="px-4 py-3 font-medium">{t("kind")}</th>
                <th className="px-4 py-3 font-medium">{t("starts")}</th>
                <th className="px-4 py-3 font-medium">{t("ends")}</th>
                <th className="px-4 py-3 font-medium">{tc("actions")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {items.map((p) => (
                <tr key={p.id}>
                  <td className="px-4 py-3 font-medium text-foreground">
                    {p.title}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {p.businessName || "—"}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {tp(`kind.${p.kind}`)}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {p.startsAt
                      ? new Date(p.startsAt).toLocaleDateString("en-GB")
                      : "—"}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {p.endsAt
                      ? new Date(p.endsAt).toLocaleDateString("en-GB")
                      : "—"}
                  </td>
                  <td className="px-4 py-3">
                    <AdminStatusActions
                      entityId={p.id}
                      status={p.status}
                      options={OPTIONS.map((s) => ({
                        value: s,
                        label: ta(s),
                      }))}
                      action={adminSetPromotionStatus}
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
        basePath="/admin/promotions"
        params={{ status: sp.status }}
      />
    </div>
  );
}

export default function AdminPromotionsPage({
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
