"use client";

import { useState } from "react";
import { Link } from "@/lib/i18n/navigation";
import { useLocale, useTranslations } from "next-intl";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  markAllNotificationsRead,
  markNotificationRead,
} from "@/app/actions/messages";
import { useToast } from "@/components/ui/toast";
import type { AppNotification } from "@/lib/messages/queries";

function hrefFor(n: AppNotification): string | null {
  const payload = n.payload as Record<string, unknown>;
  switch (n.type) {
    case "message":
      return `/messages/${payload.conversation_id ?? n.entityId ?? ""}`;
    case "community":
      return `/posts/${payload.post_id ?? n.entityId ?? ""}`;
    case "job_application":
      return "/jobs/applications";
    case "event":
      return `/events/${payload.event_id ?? n.entityId ?? ""}`;
    default:
      return null;
  }
}

function textFor(
  n: AppNotification,
  t: (k: string, v?: Record<string, string | number>) => string,
) {
  const actor = n.actorName ?? "";
  switch (n.type) {
    case "message":
      return n.actorName
        ? t("newMessage", { actor })
        : t("newMessageNoActor");
    case "community":
      return n.actorName ? t("commentOnPost", { actor }) : t("commentNoActor");
    case "job_application": {
      const status = String(n.payload.status ?? "");
      return n.actorName || status
        ? t("applicationUpdate", { status: status || "updated" })
        : t("applicationNoActor");
    }
    case "event":
      return n.actorName ? t("eventRegistration", { actor }) : t("eventNoActor");
    default:
      return t("announcement");
  }
}

export function NotificationsList({
  notifications,
}: {
  notifications: AppNotification[];
}) {
  const t = useTranslations("notifications");
  const locale = useLocale();
  const { toast } = useToast();
  const [items, setItems] = useState(notifications);
  const [pending, setPending] = useState(false);

  async function read(id: string) {
    setItems((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n)),
    );
    await markNotificationRead(id);
  }

  async function readAll() {
    setPending(true);
    const result = await markAllNotificationsRead();
    setPending(false);
    if (result.error) {
      toast(result.error, "error");
      return;
    }
    setItems((prev) => prev.map((n) => ({ ...n, read: true })));
    toast(t("markedAll"), "success");
  }

  const unread = items.some((n) => !n.read);

  return (
    <div className="space-y-3">
      {unread && (
        <div className="flex justify-end">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={pending}
            onClick={readAll}
          >
            {t("markAllRead")}
          </Button>
        </div>
      )}
      {items.length === 0 ? (
        <p className="py-10 text-center text-sm text-muted-foreground">
          {t("empty")}
        </p>
      ) : (
        items.map((n) => {
          const href = hrefFor(n);
          const inner = (
            <Card
              className={`flex items-start justify-between gap-3 p-4 ${
                n.read ? "opacity-70" : "border-primary/40"
              }`}
            >
              <div className="min-w-0">
                <p className="text-sm text-foreground">{textFor(n, t)}</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {[
                    "message",
                    "community",
                    "job_application",
                    "event",
                    "membership",
                    "admin",
                  ].includes(n.type)
                    ? t(`types.${n.type}`)
                    : n.type}{" "}
                  ·{" "}
                  {new Date(n.createdAt).toLocaleString(
                    locale === "am" ? "am-ET" : "en-GB",
                    { dateStyle: "medium", timeStyle: "short" },
                  )}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                {!n.read && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => read(n.id)}
                  >
                    {t("markRead")}
                  </Button>
                )}
                {href && n.read && (
                  <Link
                    href={href}
                    className={buttonVariants({ variant: "outline", size: "sm" })}
                    onClick={() => read(n.id)}
                  >
                    {t("view")}
                  </Link>
                )}
              </div>
            </Card>
          );
          return n.read && href ? (
            <Link key={n.id} href={href} className="block">
              {inner}
            </Link>
          ) : (
            <div key={n.id}>{inner}</div>
          );
        })
      )}
    </div>
  );
}
