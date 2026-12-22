"use client";

import { useState } from "react";
import { useRouter } from "@/lib/i18n/navigation";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { setJobStatus } from "@/app/actions/jobs";
import { useToast } from "@/components/ui/toast";

export function JobStatusButtons({ jobId, status }: { jobId: string; status: string }) {
  const t = useTranslations("jobs");
  const router = useRouter();
  const { toast } = useToast();
  const [pending, setPending] = useState(false);

  async function set(next: string) {
    setPending(true);
    const result = await setJobStatus(jobId, next);
    setPending(false);
    if (result.error) {
      toast(result.error, "error");
      return;
    }
    router.refresh();
  }

  return (
    <div className="flex flex-wrap gap-2">
      {status !== "open" && (
        <Button size="sm" disabled={pending} onClick={() => set("open")}>
          {t("status.open")}
        </Button>
      )}
      {status === "open" && (
        <Button size="sm" variant="outline" disabled={pending} onClick={() => set("paused")}>
          {t("status.paused")}
        </Button>
      )}
      {status !== "closed" && status !== "removed" && (
        <Button size="sm" variant="outline" disabled={pending} onClick={() => set("closed")}>
          {t("status.closed")}
        </Button>
      )}
    </div>
  );
}
