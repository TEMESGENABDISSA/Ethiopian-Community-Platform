import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { Card } from "@/components/ui/card";
import { Select } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Pagination } from "@/components/features/community/Pagination";
import { AdminStatusActions } from "@/components/features/admin/StatusActions";
import { adminSetBusinessStatus } from "@/app/actions/admin";
import {
  getAdminBusinesses,
  ADMIN_PAGE_SIZE,
} from "@/lib/admin/queries";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("admin.businessesPage");
  return { title: t("title") };
}

const FILTERS = ["", "pending", "active", "suspended", "closed"];
const OPTIONS = ["pending", "active", "suspended", "closed"];

type SearchParams = Promise<{ status?: string; page?: string }>;

async function Body({ searchParams }: { searchParams: SearchParams }) {
  const t = await getTranslations("admin.businessesPage");
  const tc = await getTranslations("admin.common");
  const ts = await getTranslations("admin.status");
  const ta = await getTranslations("admin.actions");
  const sp = await searchParams;
  const page = Math.max(1, parseInt(sp.page ?? "1", 10) || 1);
  const { items, total } = await getAdminBusinesses(sp.status || undefined, page);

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
          <table className="w-full min-w-[820px] text-sm">
            <thead>
              <tr className="border-b border-border text-left text-xs uppercase tracking-wide text-muted-foreground">
                <th className="px-4 py-3 font-medium">{t("name")}</th>
                <th className="px-4 py-3 font-medium">{t("owner")}</th>
                <th className="px-4 py-3 font-medium">{t("city")}</th>
                <th className="px-4 py-3 font-medium">{t("category")}</th>
                <th className="px-4 py-3 font-medium">{t("created")}</th>
                <th className="px-4 py-3 font-medium">{tc("actions")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {items.map((b) => (
                <tr key={b.id}>
                  <td className="px-4 py-3 font-medium text-foreground">
                    {b.name}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {b.ownerName ?? "—"}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {b.cityName || "—"}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {b.categoryName || "—"}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {new Date(b.createdAt).toLocaleDateString("en-GB")}
                  </td>
                  <td className="px-4 py-3">
                    <AdminStatusActions
                      entityId={b.id}
                      status={b.status}
                      options={OPTIONS.map((s) => ({
                        value: s,
                        label: ta(s),
                      }))}
                      action={adminSetBusinessStatus}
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
        basePath="/admin/businesses"
        params={{ status: sp.status }}
      />
    </div>
  );
}

export default function AdminBusinessesPage({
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
