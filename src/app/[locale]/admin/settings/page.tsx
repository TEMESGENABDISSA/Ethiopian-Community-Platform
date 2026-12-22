import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { SettingEditor } from "@/components/features/admin/SettingEditor";
import { getPlatformSettings } from "@/lib/admin/queries";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("admin.settingsPage");
  return { title: t("title") };
}

async function Body() {
  const t = await getTranslations("admin.settingsPage");
  const settings = await getPlatformSettings();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">{t("title")}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{t("subtitle")}</p>
        <p className="mt-2 text-xs text-muted-foreground">{t("hint")}</p>
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        {settings.map((s) => (
          <SettingEditor
            key={s.key}
            settingKey={s.key}
            initialValue={JSON.stringify(s.value, null, 2)}
          />
        ))}
        <SettingEditor settingKey="" initialValue="{}" />
      </div>
    </div>
  );
}

export default function AdminSettingsPage() {
  return (
    <Suspense
      fallback={<div className="h-64 animate-pulse bg-accent/40" aria-hidden="true" />}
    >
      <Body />
    </Suspense>
  );
}
