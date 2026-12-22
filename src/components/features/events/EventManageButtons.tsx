"use client";

import { useState } from "react";
import { useRouter } from "@/lib/i18n/navigation";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { setEventStatus } from "@/app/actions/marketplace";
import { useToast } from "@/components/ui/toast";

export function EventManageButtons({
  eventId,
  status,
}: {
  eventId: string;
  status: string;
}) {
  const t = useTranslations("events");
  const router = useRouter();
  const { toast } = useToast();
  const [pending, setPending] = useState<string | null>(null);

  async function act(next: string) {
    if (
      next === "cancelled" &&
      !window.confirm(t("confirmCancelEvent"))
    ) {
      return;
    }
    setPending(next);
    const result = await setEventStatus(eventId, next);
    setPending(null);
    if (result.error) {
      toast(result.error, "error");
      return;
    }
    if (next === "cancelled") toast(t("eventCancelled"), "success");
    router.refresh();
  }

  const btn = (s: string, label: string, variant: "default" | "outline" | "destructive" = "outline") => (
    <Button
      key={s}
      type="button"
      variant={variant}
      size="sm"
      disabled={pending !== null || status === s}
      onClick={() => act(s)}
    >
      {pending === s ? "…" : label}
    </Button>
  );

  return (
    <div className="flex flex-wrap gap-2">
      {status === "draft" && btn("published", t("publish"))}
      {status === "published" &&
        btn("completed", t("status.completed"))}
      {status !== "cancelled" && status !== "completed" &&
        btn("cancelled", t("cancelEvent"), "destructive")}
    </div>
  );
}
