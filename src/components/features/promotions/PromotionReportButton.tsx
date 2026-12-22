"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ReportDialog } from "@/components/features/community/ReportDialog";
import { useTranslations } from "next-intl";

export function PromotionReportButton({ promotionId }: { promotionId: string }) {
  const t = useTranslations("promotions");
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={() => setOpen(true)}
      >
        {t("report")}
      </Button>
      <ReportDialog
        open={open}
        onOpenChange={setOpen}
        targetType="promotion"
        targetId={promotionId}
      />
    </>
  );
}
