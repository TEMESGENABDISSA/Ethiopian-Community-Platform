"use client";

import { useState } from "react";
import { useRouter } from "@/lib/i18n/navigation";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { moderateReport, type ModerateAction } from "@/app/actions/moderation";
import { useToast } from "@/components/ui/toast";

export function ModerationButtons({ reportId }: { reportId: string }) {
  const t = useTranslations("moderation");
  const router = useRouter();
  const { toast } = useToast();
  const [pending, setPending] = useState<ModerateAction | null>(null);

  async function act(action: ModerateAction) {
    setPending(action);
    const result = await moderateReport({ reportId, action });
    setPending(null);
    if (result.error) {
      toast(result.error, "error");
      return;
    }
    toast(t("done"), "success");
    router.refresh();
  }

  return (
    <div className="flex flex-wrap gap-2">
      <Button
        size="sm"
        variant="destructive"
        disabled={pending !== null}
        onClick={() => act("remove_content")}
      >
        {pending === "remove_content" ? "…" : t("removeContent")}
      </Button>
      <Button
        size="sm"
        variant="outline"
        disabled={pending !== null}
        onClick={() => act("escalate")}
      >
        {pending === "escalate" ? "…" : t("escalate")}
      </Button>
      <Button
        size="sm"
        variant="outline"
        disabled={pending !== null}
        onClick={() => act("dismiss")}
      >
        {pending === "dismiss" ? "…" : t("dismiss")}
      </Button>
    </div>
  );
}
