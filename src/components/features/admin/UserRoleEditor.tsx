"use client";

import { useState } from "react";
import { useRouter } from "@/lib/i18n/navigation";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select } from "@/components/ui/input";
import { adminSetUserRole } from "@/app/actions/admin";
import { useToast } from "@/components/ui/toast";

const ALL_ROLES = ["member", "business_owner", "employer", "moderator", "admin"];

export function UserRoleEditor({
  userId,
  roles,
}: {
  userId: string;
  roles: string[];
}) {
  const t = useTranslations("admin.rolesPage");
  const router = useRouter();
  const { toast } = useToast();
  const [selected, setSelected] = useState("");
  const [pending, setPending] = useState(false);

  async function grant() {
    if (!selected) return;
    setPending(true);
    const result = await adminSetUserRole({
      userId,
      role: selected,
      grant: true,
    });
    setPending(false);
    if (result.error) {
      toast(result.error, "error");
      return;
    }
    setSelected("");
    toast(t("roleGranted"), "success");
    router.refresh();
  }

  async function revoke(role: string) {
    setPending(true);
    const result = await adminSetUserRole({
      userId,
      role,
      grant: false,
    });
    setPending(false);
    if (result.error) {
      toast(result.error, "error");
      return;
    }
    toast(t("roleRevoked"), "success");
    router.refresh();
  }

  const available = ALL_ROLES.filter((r) => !roles.includes(r));

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {roles.map((r) => (
        <Badge key={r} variant={r === "admin" ? "gold" : "secondary"}>
          {r}
          <button
            type="button"
            disabled={pending}
            onClick={() => revoke(r)}
            className="ml-1.5 hover:text-destructive"
            aria-label={`${t("revoke")} ${r}`}
          >
            ×
          </button>
        </Badge>
      ))}
      {available.length > 0 && (
        <span className="flex items-center gap-1">
          <Select
            value={selected}
            onChange={(e) => setSelected(e.target.value)}
            className="h-8 w-36 text-xs"
            aria-label={t("grantRole")}
          >
            <option value="">{t("grantRole")}</option>
            {available.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </Select>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={pending || !selected}
            onClick={grant}
          >
            {t("add")}
          </Button>
        </span>
      )}
    </div>
  );
}
