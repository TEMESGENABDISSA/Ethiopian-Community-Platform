"use client";

import { useState } from "react";
import { useRouter } from "@/lib/i18n/navigation";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { removeAttendee } from "@/app/actions/marketplace";
import { useToast } from "@/components/ui/toast";

export function AttendeeManager({
  eventId,
  attendees,
}: {
  eventId: string;
  attendees: { id: string; name: string; status: string }[];
}) {
  const t = useTranslations("events");
  const router = useRouter();
  const { toast } = useToast();
  const [pendingId, setPendingId] = useState<string | null>(null);

  async function remove(id: string) {
    setPendingId(id);
    const result = await removeAttendee(id, eventId);
    setPendingId(null);
    if (result.error) {
      toast(result.error, "error");
      return;
    }
    router.refresh();
  }

  const active = attendees.filter(
    (a) => a.status === "registered" || a.status === "waitlisted",
  );

  if (active.length === 0) {
    return <p className="text-sm text-muted-foreground">{t("noAttendees")}</p>;
  }

  return (
    <ul className="divide-y divide-border">
      {active.map((a) => (
        <li key={a.id} className="flex items-center justify-between py-2">
          <span className="text-sm text-foreground">
            {a.name}
            {a.status === "waitlisted" && (
              <span className="ml-2 text-xs text-muted-foreground">
                ({t("waitlisted")})
              </span>
            )}
          </span>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={pendingId === a.id}
            onClick={() => remove(a.id)}
          >
            {pendingId === a.id ? "…" : t("removeAttendee")}
          </Button>
        </li>
      ))}
    </ul>
  );
}
