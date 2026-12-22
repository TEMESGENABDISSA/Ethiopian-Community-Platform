import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { getAdminStats, getRecentActivity } from "@/lib/admin/queries";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("admin.overview");
  return { title: t("title") };
}

const STAT_KEYS = [
  "users",
  "communities",
  "jobs",
  "events",
  "businesses",
  "openReports",
  "pendingBusinesses",
  "draftJobs",
] as const;

async function OverviewBody() {
  const t = await getTranslations("admin.overview");
  const [stats, activity] = await Promise.all([
    getAdminStats(),
    getRecentActivity(10),
  ]);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-foreground">{t("title")}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{t("subtitle")}</p>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {STAT_KEYS.map((key) => (
          <Card key={key} className="p-4">
            <p className="text-2xl font-bold text-foreground">
              {stats[key as keyof typeof stats]}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              {t(`stats.${key}`)}
            </p>
          </Card>
        ))}
      </div>

      <div>
        <h2 className="text-lg font-semibold text-foreground">
          {t("recentActivity")}
        </h2>
        {activity.length === 0 ? (
          <p className="mt-3 text-sm text-muted-foreground">
            {t("activityEmpty")}
          </p>
        ) : (
          <Card className="mt-3 overflow-x-auto p-0">
            <table className="w-full min-w-[560px] text-sm">
              <thead>
                <tr className="border-b border-border text-left text-xs uppercase tracking-wide text-muted-foreground">
                  <th className="px-4 py-3 font-medium">{t("actor")}</th>
                  <th className="px-4 py-3 font-medium">{t("action")}</th>
                  <th className="px-4 py-3 font-medium">{t("entity")}</th>
                  <th className="px-4 py-3 font-medium">{t("time")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {activity.map((a) => (
                  <tr key={a.id}>
                    <td className="px-4 py-3 text-foreground">{a.actor}</td>
                    <td className="px-4 py-3">
                      <Badge variant="secondary">{a.action}</Badge>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {a.entityType ?? "—"}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {new Date(a.createdAt).toLocaleString("en-GB", {
                        dateStyle: "medium",
                        timeStyle: "short",
                      })}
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

export default function AdminOverviewPage() {
  return (
    <Suspense
      fallback={<div className="h-64 animate-pulse bg-accent/40" aria-hidden="true" />}
    >
      <OverviewBody />
    </Suspense>
  );
}
