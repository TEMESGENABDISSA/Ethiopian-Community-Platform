"use client";

import { useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { uploadAvatar } from "@/app/actions/auth";
import { useToast } from "@/components/ui/toast";

export function AvatarUpload({ currentUrl }: { currentUrl: string | null }) {
  const t = useTranslations("account");
  const { toast } = useToast();
  const inputRef = useRef<HTMLInputElement>(null);
  const [pending, setPending] = useState(false);

  async function onFile(file: File | undefined) {
    if (!file) return;
    setPending(true);
    const formData = new FormData();
    formData.set("avatar", file);
    const result = await uploadAvatar(formData);
    setPending(false);
    toast(result.error ?? t("photoUpdated"), result.error ? "error" : "success");
  }

  return (
    <Card className="p-6">
      <h2 className="text-lg font-semibold text-foreground">{t("photoSection")}</h2>
      <div className="mt-4 flex items-center gap-4">
        {currentUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={currentUrl} alt="" className="h-16 w-16 rounded-full object-cover" />
        ) : (
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-xl font-semibold text-primary">
            ?
          </div>
        )}
        <div>
          <input
            ref={inputRef}
            type="file"
            accept="image/png,image/jpeg"
            className="hidden"
            onChange={(e) => onFile(e.target.files?.[0])}
          />
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={pending}
            onClick={() => inputRef.current?.click()}
          >
            {pending ? "…" : t("uploadPhoto")}
          </Button>
          <p className="mt-1 text-xs text-muted-foreground">{t("photoHint")}</p>
        </div>
      </div>
    </Card>
  );
}
