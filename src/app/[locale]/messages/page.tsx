import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { PageHero } from "@/components/features/PageHero";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Link } from "@/lib/i18n/navigation";
import { NewConversationDialog } from "@/components/features/messages/NewConversationDialog";
import { requireUser } from "@/lib/auth";
import { getConversations } from "@/lib/messages/queries";

export async function generateMetadata(): Promise<Metadata> {
  return { title: "Messages" };
}

export default async function MessagesPage() {
  const t = await getTranslations("messages");
  await requireUser("/messages");
  const conversations = await getConversations();

  return (
    <>
      <PageHero title={t("title")} subtitle={t("subtitle")} />
      <section className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6">
        <div className="mb-4 flex justify-end">
          <NewConversationDialog />
        </div>
        {conversations.length === 0 ? (
          <p className="py-10 text-center text-sm text-muted-foreground">
            {t("empty")}
          </p>
        ) : (
          <ul className="space-y-2">
            {conversations.map((c) => (
              <li key={c.id}>
                <Link href={`/messages/${c.id}`} className="block">
                  <Card className="flex items-center justify-between gap-3 p-4 transition-shadow hover:shadow-raised">
                    <div className="min-w-0">
                      <p className="truncate font-medium text-foreground">
                        {c.type === "direct"
                          ? (c.otherName ?? c.name ?? t("member"))
                          : c.name || t("member")}
                      </p>
                      <p className="truncate text-sm text-muted-foreground">
                        {c.lastMessagePreview || "…"}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      {c.lastMessageAt && (
                        <span className="text-xs text-muted-foreground">
                          {new Date(c.lastMessageAt).toLocaleDateString(
                            "en-GB",
                            { month: "short", day: "numeric" },
                          )}
                        </span>
                      )}
                      {c.unreadCount > 0 && (
                        <Badge variant="gold">{c.unreadCount}</Badge>
                      )}
                    </div>
                  </Card>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
