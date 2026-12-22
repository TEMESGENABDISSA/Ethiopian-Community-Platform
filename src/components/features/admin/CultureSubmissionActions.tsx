"use client";

import { useState } from "react";
import { useRouter } from "@/lib/i18n/navigation";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { adminReviewSubmission } from "@/app/actions/culture";
import { useToast } from "@/components/ui/toast";

export function CultureSubmissionActions({ id }: { id: string }) {
  const t = useTranslations("admin.culturePage");
  const router = useRouter();
  const { toast } = useToast();
  const [note, setNote] = useState("");
  const [pending, setPending] = useState(false);

  async function review(approve: boolean) {
    if (!approve && !window.confirm(t("reject") + "?")) return;
    setPending(true);
    const result = await adminReviewSubmission({
      id,
      approve,
      note: note || undefined,
    });
    setPending(false);
    if (result.error) {
      toast(result.error, "error");
      return;
    }
    toast(approve ? t("approved") : t("rejected"), "success");
    router.refresh();
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Input
        value={note}
        onChange={(e) => setNote(e.target.value)}
        placeholder={t("reviewNotePlaceholder")}
        className="h-9 w-56 text-xs"
      />
      <Button
        type="button"
        size="sm"
        disabled={pending}
        onClick={() => review(true)}
      >
        {t("approve")}
      </Button>
      <Button
        type="button"
        size="sm"
        variant="outline"
        disabled={pending}
        onClick={() => review(false)}
      >
        {t("reject")}
      </Button>
    </div>
  );
}
