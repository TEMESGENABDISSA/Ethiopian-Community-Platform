"use client";

import { useState } from "react";
import { useRouter } from "@/lib/i18n/navigation";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/components/ui/toast";

const DESTRUCTIVE = new Set(["cancelled", "removed", "suspended", "archived", "closed"]);

export function AdminStatusActions({
  entityId,
  status,
  options,
  action,
  confirmKey,
}: {
  entityId: string;
  status: string;
  options: { value: string; label: string }[];
  action: (id: string, status: string) => Promise<{ error?: string }>;
  confirmKey?: string;
}) {
  const t = useTranslations("admin.common");
  const router = useRouter();
  const { toast } = useToast();
  const [pending, setPending] = useState<string | null>(null);

  async function act(next: string) {
    if (
      confirmKey &&
      DESTRUCTIVE.has(next) &&
      !window.confirm(t(confirmKey))
    ) {
      return;
    }
    setPending(next);
    const result = await action(entityId, next);
    setPending(null);
    if (result.error) {
      toast(result.error, "error");
      return;
    }
    toast(t("statusUpdated"), "success");
    router.refresh();
  }

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <Badge variant="secondary">{status}</Badge>
      {options
        .filter((o) => o.value !== status)
        .map((o) => (
          <Button
            key={o.value}
            type="button"
            variant={DESTRUCTIVE.has(o.value) ? "destructive" : "outline"}
            size="sm"
            disabled={pending !== null}
            onClick={() => act(o.value)}
          >
            {pending === o.value ? "…" : o.label}
          </Button>
        ))}
    </div>
  );
}
