"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { createClient } from "@/lib/supabase/client";
import {
  deleteMessage,
  loadOlderMessages,
  markConversationRead,
  sendMessage,
} from "@/app/actions/messages";
import { useToast } from "@/components/ui/toast";
import type { Message } from "@/lib/messages/queries";

function timeLabel(iso: string, locale: string, t: (k: string, v?: Record<string, string | number>) => string) {
  const d = new Date(iso);
  const diffMin = Math.floor((Date.now() - d.getTime()) / 60000);
  if (diffMin < 1) return t("justNow");
  if (diffMin < 60) return t("minutesAgo", { count: diffMin });
  const diffH = Math.floor(diffMin / 60);
  if (diffH < 24) return t("hoursAgo", { count: diffH });
  return d.toLocaleDateString(locale === "am" ? "am-ET" : "en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export function MessageThread({
  conversationId,
  otherName,
  viewerId,
  initialMessages,
  initialHasMore,
}: {
  conversationId: string;
  otherName: string;
  viewerId: string;
  initialMessages: Message[];
  initialHasMore: boolean;
}) {
  const t = useTranslations("messages");
  const locale = useLocale();
  const { toast } = useToast();
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [hasMore, setHasMore] = useState(initialHasMore);
  const [loadingOlder, setLoadingOlder] = useState(false);
  const [body, setBody] = useState("");
  const [image, setImage] = useState<File | null>(null);
  const [pending, setPending] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const supabase = createClient();

  const scrollToBottom = useCallback(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, []);

  useEffect(() => {
    markConversationRead(conversationId);
    const channel = supabase
      .channel(`messages-${conversationId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "messages",
          filter: `conversation_id=eq.${conversationId}`,
        },
        (payload) => {
          const m = payload.new as {
            id: string;
            sender_id: string | null;
            body_i18n: Record<string, string> | null;
            kind: string;
            media_path: string | null;
            reply_to: string | null;
            deleted_at: string | null;
            created_at: string;
          };
          setMessages((prev) => {
            if (prev.some((p) => p.id === m.id)) return prev;
            const bodyText =
              (m.body_i18n?.[locale] ?? m.body_i18n?.en ?? "") as string;
            return [
              ...prev,
              {
                id: m.id,
                senderId: m.sender_id,
                body: bodyText,
                kind: m.kind,
                mediaUrl: null,
                replyTo: m.reply_to,
                deleted: m.deleted_at != null,
                createdAt: m.created_at,
                mine: m.sender_id === viewerId,
              },
            ];
          });
          markConversationRead(conversationId);
          scrollToBottom();
        },
      )
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [conversationId]);

  useEffect(() => {
    scrollToBottom();
  }, [messages.length, scrollToBottom]);

  async function loadOlder() {
    const oldest = messages[0]?.createdAt;
    if (!oldest || loadingOlder) return;
    setLoadingOlder(true);
    const res = await loadOlderMessages(conversationId, oldest);
    setLoadingOlder(false);
    if (res.messages.length) {
      setMessages((prev) => [...res.messages, ...prev]);
      setHasMore(res.hasMore);
    } else {
      setHasMore(false);
    }
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if ((!body.trim() && !image) || pending) return;
    if (image && image.size > 8 * 1024 * 1024) {
      toast(t("imageTooLarge"), "error");
      return;
    }
    setPending(true);
    const fd = image ? new FormData() : undefined;
    if (fd && image) fd.set("image", image);
    const result = await sendMessage(
      conversationId,
      body,
      locale,
      null,
      fd,
    );
    setPending(false);
    if (result.error) {
      toast(result.error, "error");
      return;
    }
    setBody("");
    setImage(null);
    scrollToBottom();
  }

  async function remove(id: string) {
    const result = await deleteMessage(id);
    if (result.error) {
      toast(result.error, "error");
      return;
    }
    setMessages((prev) =>
      prev.map((m) => (m.id === id ? { ...m, deleted: true, body: "" } : m)),
    );
  }

  return (
    <div className="flex h-[calc(100dvh-220px)] min-h-[420px] flex-col">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-foreground">{otherName}</h2>
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto rounded-xl border border-border bg-card p-4">
        {hasMore && (
          <div className="text-center">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={loadingOlder}
              onClick={loadOlder}
            >
              {loadingOlder ? t("loading") : t("loadOlder")}
            </Button>
          </div>
        )}
        {messages.length === 0 && (
          <p className="py-8 text-center text-sm text-muted-foreground">
            {t("emptyThread")}
          </p>
        )}
        {messages.map((m) => (
          <div
            key={m.id}
            className={`flex ${m.mine ? "justify-end" : "justify-start"}`}
          >
            <div
              className={`group max-w-[75%] rounded-2xl px-4 py-2 text-sm ${
                m.mine
                  ? "bg-primary text-primary-foreground"
                  : "bg-accent text-foreground"
              }`}
            >
              {m.deleted ? (
                <p className="italic opacity-70">{t("deletedMessage")}</p>
              ) : (
                <>
                  {m.mediaUrl && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={m.mediaUrl}
                      alt=""
                      className="mb-1 max-h-64 rounded-lg"
                    />
                  )}
                  {m.body && (
                    <p className="whitespace-pre-line break-words">{m.body}</p>
                  )}
                </>
              )}
              <div
                className={`mt-1 flex items-center justify-between gap-3 text-[10px] ${
                  m.mine ? "text-primary-foreground/70" : "text-muted-foreground"
                }`}
              >
                <span>{timeLabel(m.createdAt, locale, t)}</span>
                {m.mine && !m.deleted && (
                  <button
                    type="button"
                    onClick={() => remove(m.id)}
                    className="opacity-0 transition-opacity hover:underline group-hover:opacity-100"
                  >
                    {t("deleteMessage")}
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      <form onSubmit={submit} className="mt-3 flex items-end gap-2">
        <label className="cursor-pointer rounded-lg border border-border px-3 py-2 text-sm text-muted-foreground hover:bg-accent">
          {t("attachImage")}
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="hidden"
            onChange={(e) => setImage(e.target.files?.[0] ?? null)}
          />
        </label>
        {image && (
          <span className="flex items-center gap-1 text-xs text-muted-foreground">
            {image.name}
            <button
              type="button"
              onClick={() => setImage(null)}
              className="hover:text-foreground"
            >
              ×
            </button>
          </span>
        )}
        <Input
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder={t("typeMessage")}
          className="flex-1"
        />
        <Button type="submit" disabled={pending || (!body.trim() && !image)}>
          {pending ? t("sending") : t("send")}
        </Button>
      </form>
    </div>
  );
}
