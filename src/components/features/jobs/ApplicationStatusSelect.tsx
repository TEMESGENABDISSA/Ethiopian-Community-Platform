"use client";

import { useState } from "react";
import { useRouter } from "@/lib/i18n/navigation";
import { useTranslations } from "next-intl";
import { Select } from "@/components/ui/input";
import { updateApplicationStatus } from "@/app/actions/jobs";
import { useToast } from "@/components/ui/toast";

const STATUSES = ["reviewing", "shortlisted", "rejected", "hired"] as const;

export function ApplicationStatusSelect({
  applicationId,
  current,
}: {
  applicationId: string;
  current: string;
}) {
  const t = useTranslations("jobs");
  const router = useRouter();
  const { toast } = useToast();
  const [pending, setPending] = useState(false);

  async function change(e: React.ChangeEvent<HTMLSelectElement>) {
    const status = e.target.value;
    setPending(true);
    const result = await updateApplicationStatus({ applicationId, status });
    setPending(false);
    if (result.error) {
      toast(result.error, "error");
      e.target.value = current;
      return;
    }
    router.refresh();
  }

  return (
    <Select
      value={current}
      disabled={pending}
      onChange={change}
      className="h-9 w-auto min-w-36 text-xs"
      aria-label={t("employer.setStatus")}
    >
      {["submitted", "withdrawn", ...STATUSES].map((s) => (
        <option key={s} value={s}>
          {t(`appStatus.${s}`)}
        </option>
      ))}
    </Select>
  );
}
