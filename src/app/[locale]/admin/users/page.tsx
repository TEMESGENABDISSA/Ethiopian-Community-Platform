import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Pagination } from "@/components/features/community/Pagination";
import { UserRoleEditor } from "@/components/features/admin/UserRoleEditor";
import { searchAdminUsers, ADMIN_PAGE_SIZE } from "@/lib/admin/queries";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("admin.usersPage");
  return { title: t("title") };
}

type SearchParams = Promise<{ q?: string; page?: string }>;

async function UsersBody({ searchParams }: { searchParams: SearchParams }) {
  const t = await getTranslations("admin.usersPage");
  const tc = await getTranslations("admin.common");
  const sp = await searchParams;
  const page = Math.max(1, parseInt(sp.page ?? "1", 10) || 1);
  const { items, total } = await searchAdminUsers(sp.q ?? "", page);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">{t("title")}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{t("subtitle")}</p>
      </div>

      <form method="get" className="flex gap-2">
        <Input
          name="q"
          defaultValue={sp.q ?? ""}
          placeholder={t("searchPlaceholder")}
          className="max-w-sm"
        />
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
          <table className="w-full min-w-[720px] text-sm">
            <thead>
              <tr className="border-b border-border text-left text-xs uppercase tracking-wide text-muted-foreground">
                <th className="px-4 py-3 font-medium">{t("name")}</th>
                <th className="px-4 py-3 font-medium">{t("username")}</th>
                <th className="px-4 py-3 font-medium">{t("city")}</th>
                <th className="px-4 py-3 font-medium">{t("type")}</th>
                <th className="px-4 py-3 font-medium">{t("joined")}</th>
                <th className="px-4 py-3 font-medium">{t("roles")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {items.map((u) => (
                <tr key={u.id} className={u.deleted ? "opacity-50" : ""}>
                  <td className="px-4 py-3">
                    <span className="font-medium text-foreground">
                      {u.name}
                    </span>
                    {u.deleted && (
                      <Badge variant="destructive" className="ml-2">
                        {t("deleted")}
                      </Badge>
                    )}
                    {u.verified && !u.deleted && (
                      <Badge variant="success" className="ml-2">
                        {t("verified")}
                      </Badge>
                    )}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {u.username ? `@${u.username}` : "—"}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {u.cityName || "—"}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {u.accountType}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {new Date(u.createdAt).toLocaleDateString("en-GB")}
                  </td>
                  <td className="px-4 py-3">
                    <UserRoleEditor userId={u.id} roles={u.roles} />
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
        basePath="/admin/users"
        params={{ q: sp.q }}
      />
    </div>
  );
}

export default function AdminUsersPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  return (
    <Suspense
      fallback={<div className="h-64 animate-pulse bg-accent/40" aria-hidden="true" />}
    >
      <UsersBody searchParams={searchParams} />
    </Suspense>
  );
}
