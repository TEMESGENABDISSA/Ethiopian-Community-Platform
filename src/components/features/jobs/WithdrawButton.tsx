"use client";

import { useState } from "react";
import { useRouter } from "@/lib/i18n/navigation";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { withdrawApplication } from "@/app/actions/jobs";
import { useToast } from "@/components/ui/toast";

export function WithdrawButton({ applicationId }: { applicationId: string }) {
  const t = useTranslations("jobs");
  const router = useRouter();
  const { toast } = useToast();
  const [pending, setPending] = useState(false);

  async function withdraw() {
    setPending(true);
    const result = await withdrawApplication(applicationId);
    setPending(false);
    if (result.error) {
      toast(result.error, "error");
      return;
    }
    toast(t("withdrawn"), "success");
    router.refresh();
  }

  return (
    <Button
      size="sm"
      variant="outline"
      onClick={withdraw}
      disabled={pending}
      className="text-destructive hover:text-destructive"
    >
      {pending ? "…" : t("withdraw")}
    </Button>
  );
}
