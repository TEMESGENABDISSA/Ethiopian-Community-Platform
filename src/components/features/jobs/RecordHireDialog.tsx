"use client";

import { useState } from "react";
import { useRouter } from "@/lib/i18n/navigation";
import { useLocale, useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { recordHire } from "@/app/actions/jobs";
import { useToast } from "@/components/ui/toast";

export function RecordHireDialog({
  applicationId,
  candidateName,
}: {
  applicationId: string;
  candidateName: string;
}) {
  const t = useTranslations("jobs.employer");
  const tJobs = useTranslations("jobs");
  const locale = useLocale();
  const router = useRouter();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [roleTitle, setRoleTitle] = useState("");
  const [startDate, setStartDate] = useState("");
  const [pending, setPending] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setPending(true);
    const result = await recordHire({
      applicationId,
      roleTitle,
      startDate: startDate || undefined,
      locale,
    });
    setPending(false);
    if (result.error) {
      toast(result.error, "error");
      return;
    }
    toast(t("hiredRecorded"), "success");
    setOpen(false);
    router.refresh();
  }

  return (
    <>
      <Button size="sm" variant="outline" onClick={() => setOpen(true)}>
        {t("recordHire")}
      </Button>
      <Dialog open={open} onOpenChange={setOpen} label={t("recordHire")}>
        <form onSubmit={submit} className="space-y-4 p-6">
          <h2 className="text-lg font-semibold text-foreground">
            {t("recordHire")} — {candidateName}
          </h2>
          <div>
            <Label htmlFor={`hire-role-${applicationId}`}>{t("hireTitle")}</Label>
            <Input
              id={`hire-role-${applicationId}`}
              required
              value={roleTitle}
              onChange={(e) => setRoleTitle(e.target.value)}
            />
          </div>
          <div>
            <Label htmlFor={`hire-date-${applicationId}`}>{t("hireStartDate")}</Label>
            <Input
              id={`hire-date-${applicationId}`}
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
            >
              {tJobs("cancel")}
            </Button>
            <Button type="submit" disabled={pending || !roleTitle.trim()}>
              {pending ? "…" : t("confirmHire")}
            </Button>
          </div>
        </form>
      </Dialog>
    </>
  );
}
