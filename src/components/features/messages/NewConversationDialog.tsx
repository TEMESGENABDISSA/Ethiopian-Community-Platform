"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "@/lib/i18n/navigation";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { searchUsersAction, startConversation } from "@/app/actions/messages";
import { useToast } from "@/components/ui/toast";

type UserResult = {
  id: string;
  name: string;
  username: string | null;
  avatarPath: string | null;
};

export function NewConversationDialog() {
  const t = useTranslations("messages");
  const router = useRouter();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [results, setResults] = useState<UserResult[]>([]);
  const [pending, startTransition] = useTransition();
  const [starting, setStarting] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      if (!q.trim()) {
        setResults([]);
        return;
      }
      startTransition(async () => {
        setResults(await searchUsersAction(q));
      });
    }, 300);
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, [q]);

  async function begin(userId: string) {
    setStarting(userId);
    const result = await startConversation(userId);
    setStarting(null);
    if (result.error || !result.conversationId) {
      toast(result.error ?? "Error", "error");
      return;
    }
    setOpen(false);
    router.push(`/messages/${result.conversationId}`);
  }

  return (
    <>
      <Button type="button" size="sm" onClick={() => setOpen(true)}>
        {t("newMessage")}
      </Button>
      <Dialog open={open} onOpenChange={setOpen} label={t("newMessage")}>
        <div className="space-y-4 p-6">
          <h2 className="text-lg font-semibold text-foreground">
            {t("newMessage")}
          </h2>
          <Input
            autoFocus
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={t("searchUsers")}
          />
          <ul className="max-h-72 divide-y divide-border overflow-y-auto">
            {results.map((u) => (
              <li key={u.id} className="flex items-center justify-between py-2">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-foreground">
                    {u.name}
                  </p>
                  {u.username && (
                    <p className="truncate text-xs text-muted-foreground">
                      @{u.username}
                    </p>
                  )}
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={starting === u.id}
                  onClick={() => begin(u.id)}
                >
                  {starting === u.id ? "…" : t("startChat")}
                </Button>
              </li>
            ))}
            {!pending && q.trim() && results.length === 0 && (
              <li className="py-4 text-center text-sm text-muted-foreground">
                {t("noUsers")}
              </li>
            )}
          </ul>
        </div>
      </Dialog>
    </>
  );
}
