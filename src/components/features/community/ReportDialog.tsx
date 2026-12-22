"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Select, Textarea } from "@/components/ui/input";
import { reportContent, REPORT_REASONS } from "@/app/actions/community";
import { useToast } from "@/components/ui/toast";

export function ReportDialog({
  open,
  onOpenChange,
  targetType,
  targetId,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  targetType: string;
  targetId: string;
}) {
  const t = useTranslations("communities");
  const { toast } = useToast();
  const [reason, setReason] = useState<string>(REPORT_REASONS[0]);
  const [details, setDetails] = useState("");
  const [pending, setPending] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setPending(true);
    const result = await reportContent({
      targetType,
      targetId,
      reason,
      details,
    });
    setPending(false);
    if (result.error) {
      toast(result.error, "error");
      return;
    }
    toast(t("reportThanks"), "success");
    setDetails("");
    onOpenChange(false);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange} label={t("reportTitle")}>
      <form onSubmit={submit} className="space-y-4 p-6">
        <h2 className="text-lg font-semibold text-foreground">{t("reportTitle")}</h2>
        <div>
          <Label htmlFor="rp-reason">{t("reportReason")}</Label>
          <Select
            id="rp-reason"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
          >
            {REPORT_REASONS.map((r) => (
              <option key={r} value={r}>
                {t(`reason.${r}`)}
              </option>
            ))}
          </Select>
        </div>
        <div>
          <Label htmlFor="rp-details">{t("reportDetails")}</Label>
          <Textarea
            id="rp-details"
            rows={3}
            value={details}
            onChange={(e) => setDetails(e.target.value)}
          />
        </div>
        <div className="flex justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
          >
            {t("cancel")}
          </Button>
          <Button type="submit" disabled={pending}>
            {pending ? "…" : t("reportSubmit")}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
