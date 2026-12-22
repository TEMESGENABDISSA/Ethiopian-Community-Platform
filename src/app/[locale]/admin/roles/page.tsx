import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScopeGrantForm } from "@/components/features/admin/ScopeGrantForm";
import { RevokeScopeButton } from "@/components/features/admin/RevokeScopeButton";
import { getAdminRoles } from "@/lib/admin/queries";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("admin.rolesPage");
  return { title: t("title") };
}

async function Body() {
  const t = await getTranslations("admin.rolesPage");
  const { userRoles, scopes } = await getAdminRoles();

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-foreground">{t("title")}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{t("subtitle")}</p>
        <p className="mt-2 text-xs text-muted-foreground">{t("hint")}</p>
      </div>

      <ScopeGrantForm />

      <div>
        <h2 className="text-lg font-semibold text-foreground">
          {t("scopes")}
        </h2>
        {scopes.length === 0 ? (
          <p className="mt-3 text-sm text-muted-foreground">{t("emptyScopes")}</p>
        ) : (
          <Card className="mt-3 overflow-x-auto p-0">
            <table className="w-full min-w-[640px] text-sm">
              <thead>
                <tr className="border-b border-border text-left text-xs uppercase tracking-wide text-muted-foreground">
                  <th className="px-4 py-3 font-medium">{t("user")}</th>
                  <th className="px-4 py-3 font-medium">{t("scope")}</th>
                  <th className="px-4 py-3 font-medium">{t("expiresAt")}</th>
                  <th className="px-4 py-3 font-medium" />
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {scopes.map((s, i) => (
                  <tr key={`${s.userId}-${s.scope}-${i}`}>
                    <td className="px-4 py-3 font-medium text-foreground">
                      {s.userName}
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant="gold">{s.scope}</Badge>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {s.expiresAt
                        ? new Date(s.expiresAt).toLocaleDateString("en-GB")
                        : t("never")}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <RevokeScopeButton
                        userId={s.userId}
                        scope={s.scope}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        )}
      </div>

      <div>
        <h2 className="text-lg font-semibold text-foreground">
          {t("userRoles")}
        </h2>
        {userRoles.length === 0 ? (
          <p className="mt-3 text-sm text-muted-foreground">{t("emptyRoles")}</p>
        ) : (
          <Card className="mt-3 overflow-x-auto p-0">
            <table className="w-full min-w-[560px] text-sm">
              <thead>
                <tr className="border-b border-border text-left text-xs uppercase tracking-wide text-muted-foreground">
                  <th className="px-4 py-3 font-medium">{t("user")}</th>
                  <th className="px-4 py-3 font-medium">{t("role")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {userRoles.map((r, i) => (
                  <tr key={`${r.userId}-${r.role}-${i}`}>
                    <td className="px-4 py-3 font-medium text-foreground">
                      {r.userName}
                    </td>
                    <td className="px-4 py-3">
                      <Badge
                        variant={r.role === "admin" ? "gold" : "secondary"}
                      >
                        {r.role}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        )}
      </div>
    </div>
  );
}

export default function AdminRolesPage() {
  return (
    <Suspense
      fallback={<div className="h-64 animate-pulse bg-accent/40" aria-hidden="true" />}
    >
      <Body />
    </Suspense>
  );
}
