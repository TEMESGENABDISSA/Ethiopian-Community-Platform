"use client";

import { useRef, useState } from "react";
import { useRouter } from "@/lib/i18n/navigation";
import { useLocale, useTranslations } from "next-intl";
import { Paperclip, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input, Select, Textarea } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createPost, uploadPostMedia } from "@/app/actions/community";
import { POST_CATEGORIES } from "@/lib/community/types";
import { useToast } from "@/components/ui/toast";
import { Link } from "@/lib/i18n/navigation";

const MAX_FILES = 4;
const MAX_FILE_BYTES = 25 * 1024 * 1024;
const ALLOWED = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "video/mp4",
  "video/webm",
]);

export function PostComposer({
  communityId,
  canPost,
  isAuthenticated,
}: {
  communityId: string;
  canPost: boolean;
  isAuthenticated: boolean;
}) {
  const t = useTranslations("communities");
  const locale = useLocale();
  const router = useRouter();
  const { toast } = useToast();
  const fileRef = useRef<HTMLInputElement>(null);

  const [type, setType] = useState("discussion");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [pending, setPending] = useState(false);

  if (!isAuthenticated) {
    return (
      <Card className="p-6 text-center">
        <p className="text-sm text-muted-foreground">{t("composerLogin")}</p>
        <Link href="/login" className="mt-2 inline-block text-sm font-semibold text-primary hover:underline">
          {t("composerLogin")}
        </Link>
      </Card>
    );
  }
  if (!canPost) {
    return (
      <Card className="p-6 text-center">
        <p className="text-sm text-muted-foreground">{t("joinToPost")}</p>
      </Card>
    );
  }

  function addFiles(list: FileList | null) {
    if (!list) return;
    const next = [...files];
    for (const f of Array.from(list)) {
      if (next.length >= MAX_FILES) break;
      if (!ALLOWED.has(f.type)) {
        toast(`Unsupported file type: ${f.type || "unknown"}`, "error");
        continue;
      }
      if (f.size > MAX_FILE_BYTES) {
        toast("File too large (max 25MB)", "error");
        continue;
      }
      next.push(f);
    }
    setFiles(next);
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!body.trim()) return;
    setPending(true);
    const result = await createPost({
      communityId,
      title: title || undefined,
      body,
      type,
      locale,
    });
    if (result.error || !result.postId) {
      setPending(false);
      toast(result.error ?? "Failed to publish", "error");
      return;
    }
    if (files.length > 0) {
      const fd = new FormData();
      files.forEach((f) => fd.append("media", f));
      const up = await uploadPostMedia(result.postId, fd);
      if (up.error) toast(up.error, "error");
    }
    setPending(false);
    setTitle("");
    setBody("");
    setFiles([]);
    toast(t("postPublished"), "success");
    router.refresh();
  }

  return (
    <Card className="p-6">
      <h2 className="text-lg font-semibold text-foreground">{t("composerTitle")}</h2>
      <form onSubmit={onSubmit} className="mt-4 space-y-4">
        <div className="grid gap-4 sm:grid-cols-[200px_1fr]">
          <div>
            <Label htmlFor="pc-type">{t("postType")}</Label>
            <Select
              id="pc-type"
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
            <Label htmlFor="pc-title">{t("postTitle")}</Label>
            <Input
              id="pc-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={t("postTitlePlaceholder")}
            />
          </div>
        </div>
        <div>
          <Label htmlFor="pc-body">{t("postBody")}</Label>
          <Textarea
            id="pc-body"
            rows={4}
            required
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder={t("postBodyPlaceholder")}
          />
        </div>
        <div>
          <input
            ref={fileRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm"
            multiple
            className="hidden"
            onChange={(e) => {
              addFiles(e.target.files);
              e.target.value = "";
            }}
          />
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => fileRef.current?.click()}
            disabled={files.length >= MAX_FILES}
          >
            <Paperclip className="h-4 w-4" />
            {t("attachMedia")}
          </Button>
          {files.length > 0 && (
            <ul className="mt-2 space-y-1">
              {files.map((f, i) => (
                <li
                  key={`${f.name}-${i}`}
                  className="flex items-center justify-between rounded-lg border border-border bg-card px-3 py-1.5 text-xs"
                >
                  <span className="truncate">{f.name}</span>
                  <button
                    type="button"
                    aria-label={t("removeFile")}
                    onClick={() => setFiles(files.filter((_, j) => j !== i))}
                    className="ml-2 text-muted-foreground hover:text-destructive"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
        <Button type="submit" disabled={pending || !body.trim()}>
          {pending ? t("publishing") : t("publish")}
        </Button>
      </form>
    </Card>
  );
}
