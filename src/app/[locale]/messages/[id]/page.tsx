import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { Link } from "@/lib/i18n/navigation";
import { MessageThread } from "@/components/features/messages/MessageThread";
import { requireUser } from "@/lib/auth";
import {
  getConversationMembers,
  getMessages,
  MESSAGES_PAGE_SIZE,
} from "@/lib/messages/queries";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("messages");
  return { title: t("title") };
}

export default async function ConversationPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const t = await getTranslations("messages");
  const user = await requireUser(`/messages/${id}`);

  const members = await getConversationMembers(id);
  const me = members.find((m) => m.userId === user.id);
  if (!me) notFound();
  const other = members.find((m) => m.userId !== user.id);

  const { messages, hasMore } = await getMessages(id);

  return (
    <section className="mx-auto flex h-[calc(100dvh-140px)] w-full max-w-3xl flex-col px-4 py-6 sm:px-6">
      <Link
        href="/messages"
        className="mb-3 text-sm text-primary hover:underline"
      >
        ← {t("backToMessages")}
      </Link>
      <MessageThread
        conversationId={id}
        otherName={other?.name ?? t("member")}
        viewerId={user.id}
        initialMessages={messages.slice(-MESSAGES_PAGE_SIZE)}
        initialHasMore={hasMore}
      />
    </section>
  );
}
