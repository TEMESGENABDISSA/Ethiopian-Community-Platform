"use client";

import { useRouter } from "@/lib/i18n/navigation";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { adminSetAdminScope } from "@/app/actions/admin";
import { useToast } from "@/components/ui/toast";

export function RevokeScopeButton({
  userId,
  scope,
}: {
  userId: string;
  scope: string;
}) {
  const t = useTranslations("admin.rolesPage");
  const router = useRouter();
  const { toast } = useToast();

  async function revoke() {
    if (!window.confirm(t("revoke") + " " + scope + "?")) return;
    const result = await adminSetAdminScope({
      userId,
      scope,
      expiresAt: null,
      grant: false,
    });
    if (result.error) {
      toast(result.error, "error");
      return;
    }
    toast(t("roleRevoked"), "success");
    router.refresh();
  }

  return (
    <Button type="button" variant="ghost" size="sm" onClick={revoke}>
      {t("revoke")}
    </Button>
  );
}
