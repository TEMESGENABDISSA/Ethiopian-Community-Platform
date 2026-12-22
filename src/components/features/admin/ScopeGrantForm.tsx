"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "@/lib/i18n/navigation";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { searchUsersAction } from "@/app/actions/messages";
import { adminSetAdminScope } from "@/app/actions/admin";
import { useToast } from "@/components/ui/toast";

const SCOPES = ["moderation", "cities", "businesses", "admin"];

export function ScopeGrantForm() {
  const t = useTranslations("admin.rolesPage");
  const router = useRouter();
  const { toast } = useToast();
  const [q, setQ] = useState("");
  const [results, setResults] = useState<
    { id: string; name: string; username: string | null }[]
  >([]);
  const [userId, setUserId] = useState("");
  const [userName, setUserName] = useState("");
  const [scope, setScope] = useState(SCOPES[0]);
  const [expiresAt, setExpiresAt] = useState("");
  const [pending, startTransition] = useTransition();
  const [saving, setSaving] = useState(false);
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

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!userId) return;
    setSaving(true);
    const result = await adminSetAdminScope({
      userId,
      scope,
      expiresAt: expiresAt ? new Date(expiresAt).toISOString() : null,
      grant: true,
    });
    setSaving(false);
    if (result.error) {
      toast(result.error, "error");
      return;
    }
    toast(t("scopeGranted"), "success");
    setQ("");
    setUserId("");
    setUserName("");
    setResults([]);
    setExpiresAt("");
    router.refresh();
  }

  return (
    <form
      onSubmit={submit}
      className="grid gap-3 rounded-xl border border-border bg-card p-4 sm:grid-cols-2 lg:grid-cols-4"
    >
      <div className="relative sm:col-span-2">
        <Label htmlFor="sf-user">{t("user")}</Label>
        <Input
          id="sf-user"
          value={userName || q}
          onChange={(e) => {
            setQ(e.target.value);
            setUserId("");
            setUserName("");
          }}
          placeholder={t("searchUser")}
        />
        {results.length > 0 && !userId && (
          <ul className="absolute z-10 mt-1 w-full rounded-lg border border-border bg-popover shadow-raised">
            {results.map((u) => (
              <li key={u.id}>
                <button
                  type="button"
                  className="w-full px-3 py-2 text-left text-sm hover:bg-accent"
                  onClick={() => {
                    setUserId(u.id);
                    setUserName(u.name);
                    setQ("");
                    setResults([]);
                  }}
                >
                  {u.name}
                  {u.username ? ` (@${u.username})` : ""}
                </button>
              </li>
            ))}
          </ul>
        )}
        {pending && <p className="mt-1 text-xs text-muted-foreground">…</p>}
      </div>
      <div>
        <Label htmlFor="sf-scope">{t("scope")}</Label>
        <Select
          id="sf-scope"
          value={scope}
          onChange={(e) => setScope(e.target.value)}
        >
          {SCOPES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </Select>
      </div>
      <div>
        <Label htmlFor="sf-exp">{t("expiresAt")}</Label>
        <Input
          id="sf-exp"
          type="datetime-local"
          value={expiresAt}
          onChange={(e) => setExpiresAt(e.target.value)}
        />
      </div>
      <div className="flex items-end">
        <Button type="submit" disabled={saving || !userId}>
          {saving ? "…" : t("grantScope")}
        </Button>
      </div>
    </form>
  );
}
