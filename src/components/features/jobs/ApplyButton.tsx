"use client";

import { useState } from "react";
import { useRouter } from "@/lib/i18n/navigation";
import { useLocale, useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/input";
import { applyToJob } from "@/app/actions/jobs";
import { useToast } from "@/components/ui/toast";

export function ApplyButton({ jobId }: { jobId: string }) {
  const t = useTranslations("jobs");
  const locale = useLocale();
  const router = useRouter();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [note, setNote] = useState("");
  const [pending, setPending] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setPending(true);
    const result = await applyToJob({ jobId, coverNote: note, locale });
    setPending(false);
    if (result.error) {
      toast(result.error, "error");
      return;
    }
    toast(t("applicationSent"), "success");
    setOpen(false);
    setNote("");
    router.refresh();
  }

  return (
    <>
      <Button size="sm" onClick={() => setOpen(true)}>
        {t("apply")}
      </Button>
      <Dialog open={open} onOpenChange={setOpen} label={t("applyTitle")}>
        <form onSubmit={submit} className="space-y-4 p-6">
          <h2 className="text-lg font-semibold text-foreground">{t("applyTitle")}</h2>
          <div>
            <Label htmlFor="ap-note">{t("coverNote")}</Label>
            <Textarea
              id="ap-note"
              rows={4}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder={t("coverNotePlaceholder")}
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
            >
              {t("cancel")}
            </Button>
            <Button type="submit" disabled={pending}>
              {pending ? t("applying") : t("submitApplication")}
            </Button>
          </div>
        </form>
      </Dialog>
    </>
  );
}
