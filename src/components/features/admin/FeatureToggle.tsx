"use client";

import { useRouter } from "@/lib/i18n/navigation";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { adminToggleFeatured } from "@/app/actions/culture";
import { useToast } from "@/components/ui/toast";

export function FeatureToggle({
  id,
  featured,
}: {
  id: string;
  featured: boolean;
}) {
  const t = useTranslations("admin.culturePage");
  const router = useRouter();
  const { toast } = useToast();

  async function toggle() {
    const result = await adminToggleFeatured(id, !featured);
    if (result.error) {
      toast(result.error, "error");
      return;
    }
    router.refresh();
  }

  return (
    <Button type="button" variant="ghost" size="sm" onClick={toggle}>
      {featured ? t("unfeature") : t("feature")}
    </Button>
  );
}
