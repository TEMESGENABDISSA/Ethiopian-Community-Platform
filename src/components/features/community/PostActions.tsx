"use client";

import { useState } from "react";
import { useRouter } from "@/lib/i18n/navigation";
import { useTranslations } from "next-intl";
import { Flag, Heart, PartyPopper, HandHeart } from "lucide-react";
import { toggleReaction } from "@/app/actions/community";
import { useToast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";
import { ReportDialog } from "./ReportDialog";

type ReactionType = "like" | "celebrate" | "support";

const reactionIcons: Record<ReactionType, React.ReactNode> = {
  like: <Heart className="h-4 w-4" />,
  celebrate: <PartyPopper className="h-4 w-4" />,
  support: <HandHeart className="h-4 w-4" />,
};

export function PostActions({
  postId,
  commentId,
  initialReaction,
  initialCount,
  isAuthenticated,
}: {
  postId?: string;
  commentId?: string;
  initialReaction: ReactionType | null;
  initialCount: number;
  isAuthenticated: boolean;
}) {
  const t = useTranslations("communities");
  const router = useRouter();
  const { toast } = useToast();
  const [active, setActive] = useState<ReactionType | null>(initialReaction);
  const [count, setCount] = useState(initialCount);
  const [pending, setPending] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);

  async function react(type: ReactionType) {
    if (!isAuthenticated) {
      toast(t("loginToJoin"), "error");
      return;
    }
    setPending(true);
    const result = await toggleReaction({ postId, commentId, type });
    setPending(false);
    if (result.error) {
      toast(result.error, "error");
      return;
    }
    const wasActive = active === type;
    const hadAny = active !== null;
    setActive(result.active ? type : null);
    setCount((c) => c + (result.active ? (hadAny ? 0 : 1) : wasActive ? -1 : 0));
    router.refresh();
  }

  const targetId = postId ?? commentId!;
  const targetType = postId ? "post" : "comment";

  return (
    <div className="flex flex-wrap items-center gap-1">
      {(["like", "celebrate", "support"] as ReactionType[]).map((type) => (
        <button
          key={type}
          type="button"
          disabled={pending}
          onClick={() => react(type)}
          aria-pressed={active === type}
          aria-label={t(type)}
          className={cn(
            "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium transition-colors",
            active === type
              ? "bg-primary/10 text-primary"
              : "text-muted-foreground hover:bg-accent hover:text-foreground",
          )}
        >
          {reactionIcons[type]}
          <span className="hidden sm:inline">{t(type)}</span>
        </button>
      ))}
      <span className="ml-1 text-xs text-muted-foreground">
        {t("reactions", { count })}
      </span>
      <button
        type="button"
        onClick={() => setReportOpen(true)}
        className="ml-auto inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
        aria-label={t("report")}
      >
        <Flag className="h-3.5 w-3.5" />
        <span className="hidden sm:inline">{t("report")}</span>
      </button>
      <ReportDialog
        open={reportOpen}
        onOpenChange={setReportOpen}
        targetType={targetType}
        targetId={targetId}
      />
    </div>
  );
}
