"use client";

import { useState } from "react";
import { useRouter } from "@/lib/i18n/navigation";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input, Textarea } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { adminSetPlatformSetting } from "@/app/actions/admin";
import { useToast } from "@/components/ui/toast";

export function SettingEditor({
  settingKey,
  initialValue,
}: {
  settingKey: string;
  initialValue: string;
}) {
  const t = useTranslations("admin.settingsPage");
  const router = useRouter();
  const { toast } = useToast();
  const [key, setKey] = useState(settingKey);
  const [value, setValue] = useState(initialValue);
  const [pending, setPending] = useState(false);
  const [jsonError, setJsonError] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    let parsed: unknown;
    try {
      parsed = JSON.parse(value || "{}");
      setJsonError(false);
    } catch {
      setJsonError(true);
      return;
    }
    setPending(true);
    const result = await adminSetPlatformSetting({ key, value: parsed });
    setPending(false);
    if (result.error) {
      toast(result.error, "error");
      return;
    }
    toast(t("saved"), "success");
    router.refresh();
  }

  return (
    <Card className="p-5">
      <form onSubmit={submit} className="space-y-4">
        <div>
          <Label htmlFor={`set-key-${settingKey || "new"}`}>{t("key")}</Label>
          <Input
            id={`set-key-${settingKey || "new"}`}
            value={key}
            onChange={(e) => setKey(e.target.value)}
            placeholder="e.g. maintenance_mode"
            disabled={Boolean(settingKey)}
            required
          />
        </div>
        <div>
          <Label htmlFor={`set-val-${settingKey || "new"}`}>{t("valueJson")}</Label>
          <Textarea
            id={`set-val-${settingKey || "new"}`}
            rows={4}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            className="font-mono text-xs"
            placeholder='{"enabled": true}'
          />
          {jsonError && (
            <p className="mt-1 text-xs text-destructive">{t("invalidJson")}</p>
          )}
        </div>
        <Button type="submit" disabled={pending || !key.trim()}>
          {pending ? t("saving") : t("save")}
        </Button>
      </form>
    </Card>
  );
}
