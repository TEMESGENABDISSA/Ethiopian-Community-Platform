"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { getResumeUrl } from "@/app/actions/jobs";
import { useToast } from "@/components/ui/toast";

export function ViewResumeButton({ applicationId }: { applicationId: string }) {
  const t = useTranslations("jobs.employer");
  const { toast } = useToast();
  const [pending, setPending] = useState(false);

  async function open() {
    setPending(true);
    const result = await getResumeUrl(applicationId);
    setPending(false);
    if (result.error || !result.url) {
      toast(result.error ?? t("noResume"), "error");
      return;
    }
    window.open(result.url, "_blank", "noopener");
  }

  return (
    <Button size="sm" variant="outline" onClick={open} disabled={pending}>
      {pending ? "…" : t("viewResume")}
    </Button>
  );
}
