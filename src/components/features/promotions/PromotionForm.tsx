"use client";

import { useState } from "react";
import { useRouter } from "@/lib/i18n/navigation";
import { useLocale, useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input, Select, Textarea } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  createPromotion,
  updatePromotion,
} from "@/app/actions/marketplace";
import { useToast } from "@/components/ui/toast";

export type PromotionFormInitial = {
  id?: string;
  businessId: string;
  title: string;
  body: string;
  kind: string;
  startsAt: string;
  endsAt: string;
  status: string;
};

const KINDS = ["offer", "announcement", "service_ad", "product"];
const STATUSES = ["draft", "active", "paused", "ended"];

function toLocalInput(iso: string | null) {
  if (!iso) return "";
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function PromotionForm({
  businesses,
  initial,
}: {
  businesses: { id: string; name: string }[];
  initial?: PromotionFormInitial;
}) {
  const t = useTranslations("promotions");
  const tf = useTranslations("promotions.form");
  const locale = useLocale();
  const router = useRouter();
  const { toast } = useToast();
  const isEdit = Boolean(initial?.id);

  const [businessId, setBusinessId] = useState(
    initial?.businessId ?? businesses[0]?.id ?? "",
  );
  const [title, setTitle] = useState(initial?.title ?? "");
  const [body, setBody] = useState(initial?.body ?? "");
  const [kind, setKind] = useState(initial?.kind ?? "announcement");
  const [startsAt, setStartsAt] = useState(toLocalInput(initial?.startsAt ?? null));
  const [endsAt, setEndsAt] = useState(toLocalInput(initial?.endsAt ?? null));
  const [status, setStatus] = useState(initial?.status ?? "active");
  const [image, setImage] = useState<File | null>(null);
  const [pending, setPending] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setPending(true);
    const payload = {
      businessId,
      title,
      body,
      kind,
      startsAt: startsAt ? new Date(startsAt).toISOString() : null,
      endsAt: endsAt ? new Date(endsAt).toISOString() : null,
      status,
      locale,
    };
    const fd = image ? promoFormData(image) : undefined;
    const result = isEdit
      ? await updatePromotion(initial!.id!, payload, fd)
      : await createPromotion(payload, fd);
    setPending(false);
    if (result.error) {
      toast(result.error, "error");
      return;
    }
    toast(tf("saved"), "success");
    router.push("/promotions");
    router.refresh();
  }

  if (!isEdit && businesses.length === 0) {
    return (
      <Card className="p-6 text-center">
        <p className="text-sm text-muted-foreground">{tf("noBusiness")}</p>
      </Card>
    );
  }

  return (
    <Card className="p-6">
      <form onSubmit={submit} className="space-y-5">
        {!isEdit && (
          <div>
            <Label htmlFor="pf-biz">{tf("business")}</Label>
            <Select
              id="pf-biz"
              value={businessId}
              onChange={(e) => setBusinessId(e.target.value)}
              required
            >
              <option value="">{tf("selectBusiness")}</option>
              {businesses.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </Select>
          </div>
        )}
        <div>
          <Label htmlFor="pf-title">{tf("title")}</Label>
          <Input
            id="pf-title"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        </div>
        <div>
          <Label htmlFor="pf-body">{tf("body")}</Label>
          <Textarea
            id="pf-body"
            rows={5}
            required
            value={body}
            onChange={(e) => setBody(e.target.value)}
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="pf-kind">{tf("kind")}</Label>
            <Select
              id="pf-kind"
              value={kind}
              onChange={(e) => setKind(e.target.value)}
            >
              {KINDS.map((k) => (
                <option key={k} value={k}>
                  {t(`kind.${k}`)}
                </option>
              ))}
            </Select>
          </div>
          <div>
            <Label htmlFor="pf-status">{tf("status")}</Label>
            <Select
              id="pf-status"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  {t(`status.${s}`)}
                </option>
              ))}
            </Select>
          </div>
          <div>
            <Label htmlFor="pf-start">{tf("startsAt")}</Label>
            <Input
              id="pf-start"
              type="datetime-local"
              value={startsAt}
              onChange={(e) => setStartsAt(e.target.value)}
            />
          </div>
          <div>
            <Label htmlFor="pf-end">{tf("endsAt")}</Label>
            <Input
              id="pf-end"
              type="datetime-local"
              value={endsAt}
              onChange={(e) => setEndsAt(e.target.value)}
            />
          </div>
        </div>
        <div>
          <Label htmlFor="pf-img">{tf("image")}</Label>
          <Input
            id="pf-img"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={(e) => setImage(e.target.files?.[0] ?? null)}
          />
          <p className="mt-1 text-xs text-muted-foreground">{tf("imageHint")}</p>
        </div>
        <Button
          type="submit"
          disabled={pending || !businessId || !title.trim() || !body.trim()}
        >
          {pending ? tf("saving") : isEdit ? tf("save") : tf("create")}
        </Button>
      </form>
    </Card>
  );
}

function promoFormData(image: File) {
  const fd = new FormData();
  fd.set("image", image);
  return fd;
}
