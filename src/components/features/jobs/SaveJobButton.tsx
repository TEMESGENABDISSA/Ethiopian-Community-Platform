"use client";

import { useState } from "react";
import { useRouter } from "@/lib/i18n/navigation";
import { useTranslations } from "next-intl";
import { Bookmark } from "lucide-react";
import { toggleSavedJob } from "@/app/actions/jobs";
import { useToast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";

export function SaveJobButton({
  jobId,
  initialSaved,
}: {
  jobId: string;
  initialSaved: boolean;
}) {
  const t = useTranslations("jobs");
  const router = useRouter();
  const { toast } = useToast();
  const [saved, setSaved] = useState(initialSaved);
  const [pending, setPending] = useState(false);

  async function toggle() {
    setPending(true);
    const result = await toggleSavedJob(jobId);
    setPending(false);
    if (result.error) {
      toast(result.error === "unauthenticated" ? t("apply") + " — sign in" : result.error, "error");
      return;
    }
    setSaved(Boolean(result.saved));
    router.refresh();
  }

  return (
    <button
      type="button"
      onClick={toggle}
      disabled={pending}
      aria-label={saved ? t("unsave") : t("save")}
      aria-pressed={saved}
      className={cn(
        "rounded-lg p-2 transition-colors",
        saved
          ? "text-primary"
          : "text-muted-foreground hover:bg-accent hover:text-foreground",
      )}
    >
      <Bookmark className={cn("h-5 w-5", saved && "fill-current")} />
    </button>
  );
}
