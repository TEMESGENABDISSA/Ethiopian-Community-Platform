"use client";

import { useState } from "react";
import { useRouter } from "@/lib/i18n/navigation";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Input, Select, Textarea } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  adminSaveArticle,
  uploadCultureImage,
} from "@/app/actions/culture";
import { useToast } from "@/components/ui/toast";
import type { CultureCategory } from "@/lib/culture/queries";

export type ArticleInitial = {
  id: string;
  slug: string;
  title: Record<string, string>;
  excerpt: Record<string, string>;
  body: Record<string, string>;
  categoryId: string | null;
  sourceNote: string;
  coverImagePath: string | null;
  status: string;
  coverUrl: string | null;
};

const STATUSES = ["draft", "pending", "published", "archived"];

export function ArticleForm({
  categories,
  initial,
}: {
  categories: CultureCategory[];
  initial?: ArticleInitial;
}) {
  const t = useTranslations("admin.culturePage");
  const ts = useTranslations("admin.status");
  const router = useRouter();
  const { toast } = useToast();

  const [titleEn, setTitleEn] = useState(initial?.title?.en ?? "");
  const [titleAm, setTitleAm] = useState(initial?.title?.am ?? "");
  const [excerptEn, setExcerptEn] = useState(initial?.excerpt?.en ?? "");
  const [excerptAm, setExcerptAm] = useState(initial?.excerpt?.am ?? "");
  const [bodyEn, setBodyEn] = useState(initial?.body?.en ?? "");
  const [bodyAm, setBodyAm] = useState(initial?.body?.am ?? "");
  const [categoryId, setCategoryId] = useState(initial?.categoryId ?? "");
  const [sourceNote, setSourceNote] = useState(initial?.sourceNote ?? "");
  const [status, setStatus] = useState(initial?.status ?? "draft");
  const [cover, setCover] = useState<File | null>(null);
  const [coverPreview, setCoverPreview] = useState<string | null>(
    initial?.coverUrl ?? null,
  );
  const [pending, setPending] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setPending(true);

    let coverImagePath = initial?.coverImagePath ?? null;
    if (cover) {
      const fd = new FormData();
      fd.set("file", cover);
      const up = await uploadCultureImage(fd);
      if (up.error) {
        setPending(false);
        toast(up.error, "error");
        return;
      }
      coverImagePath = up.path ?? null;
    }

    const result = await adminSaveArticle({
      id: initial?.id,
      slug: initial?.slug,
      title: { en: titleEn, am: titleAm },
      excerpt: { en: excerptEn, am: excerptAm },
      body: { en: bodyEn, am: bodyAm },
      categoryId: categoryId || null,
      sourceNote,
      coverImagePath,
      status,
    });
    setPending(false);
    if (result.error) {
      toast(result.error, "error");
      return;
    }
    toast(t("articleSaved"), "success");
    router.push("/admin/culture");
    router.refresh();
  }

  return (
    <Card className="p-6">
      <form onSubmit={submit} className="space-y-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="af-title-en">Title (English) *</Label>
            <Input
              id="af-title-en"
              value={titleEn}
              onChange={(e) => setTitleEn(e.target.value)}
              required
            />
          </div>
          <div>
            <Label htmlFor="af-title-am">Title (አማርኛ)</Label>
            <Input
              id="af-title-am"
              value={titleAm}
              onChange={(e) => setTitleAm(e.target.value)}
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="af-ex-en">Excerpt (English)</Label>
            <Textarea
              id="af-ex-en"
              rows={2}
              value={excerptEn}
              onChange={(e) => setExcerptEn(e.target.value)}
            />
          </div>
          <div>
            <Label htmlFor="af-ex-am">Excerpt (አማርኛ)</Label>
            <Textarea
              id="af-ex-am"
              rows={2}
              value={excerptAm}
              onChange={(e) => setExcerptAm(e.target.value)}
            />
          </div>
        </div>

        <div>
          <Label htmlFor="af-body-en">Body (English) *</Label>
          <Textarea
            id="af-body-en"
            rows={10}
            value={bodyEn}
            onChange={(e) => setBodyEn(e.target.value)}
            required
            className="font-normal"
          />
          <p className="mt-1 text-xs text-muted-foreground">
            Separate paragraphs with a blank line.
          </p>
        </div>
        <div>
          <Label htmlFor="af-body-am">Body (አማርኛ)</Label>
          <Textarea
            id="af-body-am"
            rows={10}
            value={bodyAm}
            onChange={(e) => setBodyAm(e.target.value)}
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <Label htmlFor="af-cat">{t("colCategory")}</Label>
            <Select
              id="af-cat"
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
            <Label htmlFor="af-status">{t("colStatus")}</Label>
            <Select
              id="af-status"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  {ts(s)}
                </option>
              ))}
            </Select>
          </div>
          <div>
            <Label htmlFor="af-src">{t("sourceNote")}</Label>
            <Input
              id="af-src"
              value={sourceNote}
              onChange={(e) => setSourceNote(e.target.value)}
              placeholder="UNESCO, academic source, community elder…"
            />
          </div>
        </div>

        <div>
          <Label htmlFor="af-cover">{t("coverImage")}</Label>
          {coverPreview && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={coverPreview}
              alt=""
              className="mb-2 h-32 w-full max-w-md rounded-lg object-cover"
            />
          )}
          <Input
            id="af-cover"
            type="file"
            accept="image/jpeg,image/png,image/webp,image/avif"
            onChange={(e) => {
              const f = e.target.files?.[0] ?? null;
              setCover(f);
              if (f) setCoverPreview(URL.createObjectURL(f));
            }}
          />
          {initial?.coverImagePath && !cover && (
            <Badge variant="secondary" className="mt-2">
              {t("coverKept")}
            </Badge>
          )}
        </div>

        <div className="flex gap-2">
          <Button type="submit" disabled={pending}>
            {pending ? "…" : t("save")}
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => router.push("/admin/culture")}
          >
            {t("cancel")}
          </Button>
        </div>
      </form>
    </Card>
  );
}
