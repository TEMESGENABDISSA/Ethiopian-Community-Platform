"use client";

import { useState } from "react";
import { useRouter } from "@/lib/i18n/navigation";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import {
  registerForEvent,
  cancelEventRegistration,
} from "@/app/actions/marketplace";
import { useToast } from "@/components/ui/toast";

export function RegisterButton({
  eventId,
  initialStatus,
}: {
  eventId: string;
  initialStatus: string | null;
}) {
  const t = useTranslations("events");
  const router = useRouter();
  const { toast } = useToast();
  const [status, setStatus] = useState(initialStatus);
  const [pending, setPending] = useState(false);

  const registered = status === "registered" || status === "waitlisted";

  async function toggle() {
    setPending(true);
    const result = registered
      ? await cancelEventRegistration(eventId)
      : await registerForEvent(eventId);
    setPending(false);
    if (result.error) {
      toast(
        result.error === "unauthenticated" ? t("loginToRegister") : result.error,
        "error",
      );
      return;
    }
    if (registered) {
      setStatus(null);
      toast(t("registrationCancelled"), "success");
    } else {
      setStatus("registered");
      toast(t("registeredSuccess"), "success");
    }
    router.refresh();
  }

  if (registered) {
    return (
      <div className="flex items-center gap-2">
        <span className="text-xs font-medium text-primary">
          {status === "waitlisted" ? t("waitlisted") : t("registered")}
        </span>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          disabled={pending}
          onClick={toggle}
        >
          {pending ? "…" : t("cancelRegistration")}
        </Button>
      </div>
    );
  }

  return (
    <Button type="button" size="sm" disabled={pending} onClick={toggle}>
      {pending ? "…" : t("register")}
    </Button>
  );
}
