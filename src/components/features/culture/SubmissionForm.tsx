"use client";

import { useState, useTransition } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Input, Select, Textarea } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { submitCultureStory } from "@/app/actions/culture";
import { useToast } from "@/components/ui/toast";
import type { CultureCategory } from "@/lib/culture/queries";

export function SubmissionForm({
  categories,
}: {
  categories: CultureCategory[];
}) {
  const t = useTranslations("culture");
  const locale = useLocale();
  const { toast } = useToast();
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [storyLocale, setStoryLocale] = useState(locale);
  const [pending, startTransition] = useTransition();
  const [done, setDone] = useState(false);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      const result = await submitCultureStory({
        title,
        body,
        locale: storyLocale,
        categoryId: categoryId || undefined,
      });
      if (result.error) {
        toast(result.error, "error");
        return;
      }
      setDone(true);
      toast(t("submitSuccess"), "success");
    });
  }

  if (done) {
    return (
      <Card className="p-8 text-center">
        <p className="text-lg font-semibold text-foreground">
          {t("submitSuccess")}
        </p>
      </Card>
    );
  }

  return (
    <Card className="p-6">
      <form onSubmit={submit} className="space-y-4">
        <div>
          <Label htmlFor="cs-title">{t("fieldTitle")}</Label>
          <Input
            id="cs-title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={t("titlePlaceholder")}
            required
            minLength={5}
            maxLength={200}
          />
        </div>
        <div>
          <Label htmlFor="cs-body">{t("fieldBody")}</Label>
          <Textarea
            id="cs-body"
            rows={10}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder={t("bodyPlaceholder")}
            required
            minLength={50}
          />
          <p className="mt-1 text-xs text-muted-foreground">{t("minLength")}</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="cs-cat">{t("fieldCategory")}</Label>
            <Select
              id="cs-cat"
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
            >
              <option value="">—</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </Select>
          </div>
          <div>
            <Label htmlFor="cs-lang">{t("fieldLanguage")}</Label>
            <Select
              id="cs-lang"
              value={storyLocale}
              onChange={(e) => setStoryLocale(e.target.value)}
            >
              <option value="en">English</option>
              <option value="am">አማርኛ</option>
            </Select>
          </div>
        </div>
        <Button type="submit" disabled={pending}>
          {pending ? t("submitting") : t("submitButton")}
        </Button>
      </form>
    </Card>
  );
}
