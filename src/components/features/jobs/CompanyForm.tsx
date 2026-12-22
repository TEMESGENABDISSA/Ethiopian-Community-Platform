"use client";

import { useState } from "react";
import { useRouter } from "@/lib/i18n/navigation";
import { useLocale, useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input, Textarea } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createCompany } from "@/app/actions/jobs";
import { useToast } from "@/components/ui/toast";

export function CompanyForm() {
  const t = useTranslations("jobs.employer");
  const locale = useLocale();
  const router = useRouter();
  const { toast } = useToast();
  const [name, setName] = useState("");
  const [website, setWebsite] = useState("");
  const [description, setDescription] = useState("");
  const [pending, setPending] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setPending(true);
    const result = await createCompany({ name, website, description, locale });
    setPending(false);
    if (result.error) {
      toast(result.error, "error");
      return;
    }
    toast(t("created"), "success");
    setName("");
    setWebsite("");
    setDescription("");
    router.refresh();
  }

  return (
    <Card className="p-6">
      <h2 className="text-lg font-semibold text-foreground">{t("createCompany")}</h2>
      <form onSubmit={submit} className="mt-4 space-y-4">
        <div>
          <Label htmlFor="co-name">{t("companyName")}</Label>
          <Input
            id="co-name"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>
        <div>
          <Label htmlFor="co-web">{t("companyWebsite")}</Label>
          <Input
            id="co-web"
            type="url"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
          />
        </div>
        <div>
          <Label htmlFor="co-desc">{t("companyDescription")}</Label>
          <Textarea
            id="co-desc"
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>
        <Button type="submit" disabled={pending || !name.trim()}>
          {pending ? t("creating") : t("create")}
        </Button>
      </form>
    </Card>
  );
}
