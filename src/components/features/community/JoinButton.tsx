"use client";

import { useState } from "react";
import { useRouter } from "@/lib/i18n/navigation";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { joinCommunity, leaveCommunity } from "@/app/actions/community";
import { useToast } from "@/components/ui/toast";

export function JoinButton({
  communityId,
  initialJoined,
}: {
  communityId: string;
  initialJoined: boolean;
}) {
  const t = useTranslations("communities");
  const router = useRouter();
  const { toast } = useToast();
  const [joined, setJoined] = useState(initialJoined);
  const [pending, setPending] = useState(false);

  async function toggle() {
    setPending(true);
    const result = joined
      ? await leaveCommunity(communityId)
      : await joinCommunity(communityId);
    setPending(false);
    if (result.error) {
      toast(result.error === "unauthenticated" ? t("loginToJoin") : result.error, "error");
      return;
    }
    setJoined(!joined);
    router.refresh();
  }

  return (
    <Button
      type="button"
      variant={joined ? "outline" : "default"}
      size="sm"
      disabled={pending}
      onClick={toggle}
    >
      {pending ? (joined ? t("leaving") : t("joining")) : joined ? t("leave") : t("join")}
    </Button>
  );
}
