"use client";

import { useState } from "react";
import { useRouter } from "@/lib/i18n/navigation";
import { useLocale, useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Input, Select, Textarea } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { updatePost } from "@/app/actions/community";
import { POST_CATEGORIES } from "@/lib/community/types";
import { useToast } from "@/components/ui/toast";

export function EditPostDialog({
  open,
  onOpenChange,
  postId,
  initialTitle,
  initialBody,
  initialType,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  postId: string;
  initialTitle: string;
  initialBody: string;
  initialType: string;
}) {
  const t = useTranslations("communities");
  const locale = useLocale();
  const router = useRouter();
  const { toast } = useToast();
  const [title, setTitle] = useState(initialTitle);
  const [body, setBody] = useState(initialBody);
  const [type, setType] = useState(initialType);
  const [pending, setPending] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setPending(true);
    const result = await updatePost({
      postId,
      title: title || undefined,
      body,
      type,
      locale,
    });
    setPending(false);
    if (result.error) {
      toast(result.error, "error");
      return;
    }
    toast(t("postPublished"), "success");
    onOpenChange(false);
    router.refresh();
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange} label={t("edit")}>
      <form onSubmit={submit} className="space-y-4 p-6">
        <h2 className="text-lg font-semibold text-foreground">{t("edit")}</h2>
        <div>
          <Label htmlFor="ep-type">{t("postType")}</Label>
          <Select
            id="ep-type"
            value={type}
            onChange={(e) => setType(e.target.value)}
          >
            {POST_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {t(`postTypeLabel.${c}`)}
              </option>
            ))}
          </Select>
        </div>
        <div>
          <Label htmlFor="ep-title">{t("postTitle")}</Label>
          <Input
            id="ep-title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        </div>
        <div>
          <Label htmlFor="ep-body">{t("postBody")}</Label>
          <Textarea
            id="ep-body"
            rows={5}
            required
            value={body}
            onChange={(e) => setBody(e.target.value)}
          />
        </div>
        <div className="flex justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
          >
            {t("cancel")}
          </Button>
          <Button type="submit" disabled={pending || !body.trim()}>
            {pending ? "…" : t("save")}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
