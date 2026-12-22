"use client";

import { useState } from "react";
import { useRouter } from "@/lib/i18n/navigation";
import { useLocale, useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input, Select, Textarea } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createEvent, updateEvent } from "@/app/actions/marketplace";
import { useToast } from "@/components/ui/toast";

export type EventFormInitial = {
  id?: string;
  title: string;
  description: string;
  venue: string;
  categoryId: string;
  cityId: string;
  startsAt: string;
  endsAt: string;
  isOnline: boolean;
  capacity: string;
  status: string;
};

function toLocalInput(iso: string | null) {
  if (!iso) return "";
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function EventForm({
  categories,
  cities,
  initial,
}: {
  categories: { id: string; name: string }[];
  cities: { id: string; name: string }[];
  initial?: EventFormInitial;
}) {
  const t = useTranslations("events");
  const tf = useTranslations("events.form");
  const locale = useLocale();
  const router = useRouter();
  const { toast } = useToast();
  const isEdit = Boolean(initial?.id);

  const [title, setTitle] = useState(initial?.title ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [venue, setVenue] = useState(initial?.venue ?? "");
  const [categoryId, setCategoryId] = useState(initial?.categoryId ?? "");
  const [cityId, setCityId] = useState(initial?.cityId ?? "");
  const [startsAt, setStartsAt] = useState(toLocalInput(initial?.startsAt ?? null));
  const [endsAt, setEndsAt] = useState(toLocalInput(initial?.endsAt ?? null));
  const [isOnline, setIsOnline] = useState(initial?.isOnline ?? false);
  const [capacity, setCapacity] = useState(initial?.capacity ?? "");
  const [status, setStatus] = useState(initial?.status ?? "published");
  const [cover, setCover] = useState<File | null>(null);
  const [pending, setPending] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setPending(true);
    const payload = {
      title,
      description,
      venue,
      categoryId: categoryId || null,
      cityId: cityId || null,
      startsAt: startsAt ? new Date(startsAt).toISOString() : null,
      endsAt: endsAt ? new Date(endsAt).toISOString() : null,
      isOnline,
      capacity: capacity ? Number(capacity) : null,
      status,
      locale,
    };
    const fd = cover ? eventFormData(cover) : undefined;
    const result = isEdit
      ? await updateEvent(initial!.id!, payload, fd)
      : await createEvent(payload, fd);
    setPending(false);
    if (result.error) {
      toast(result.error, "error");
      return;
    }
    toast(t("saved"), "success");
    router.push(isEdit ? `/events/${initial!.id}` : "/events");
    router.refresh();
  }

  return (
    <Card className="p-6">
      <form onSubmit={submit} className="space-y-5">
        <div>
          <Label htmlFor="ef-title">{tf("title")}</Label>
          <Input
            id="ef-title"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        </div>
        <div>
          <Label htmlFor="ef-desc">{tf("description")}</Label>
          <Textarea
            id="ef-desc"
            rows={5}
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="ef-venue">{tf("venue")}</Label>
            <Input
              id="ef-venue"
              value={venue}
              onChange={(e) => setVenue(e.target.value)}
              placeholder={tf("venuePlaceholder")}
              disabled={isOnline}
            />
          </div>
          <div>
            <Label htmlFor="ef-cat">{t("category")}</Label>
            <Select
              id="ef-cat"
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
            >
              <option value="">{tf("selectCategory")}</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </Select>
          </div>
          <div>
            <Label htmlFor="ef-city">{t("city")}</Label>
            <Select
              id="ef-city"
              value={cityId}
              onChange={(e) => setCityId(e.target.value)}
            >
              <option value="">{tf("selectCity")}</option>
              {cities.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </Select>
          </div>
          <div>
            <Label htmlFor="ef-start">{tf("startsAt")}</Label>
            <Input
              id="ef-start"
              type="datetime-local"
              value={startsAt}
              onChange={(e) => setStartsAt(e.target.value)}
            />
          </div>
          <div>
            <Label htmlFor="ef-end">{tf("endsAt")}</Label>
            <Input
              id="ef-end"
              type="datetime-local"
              value={endsAt}
              onChange={(e) => setEndsAt(e.target.value)}
            />
          </div>
          <div>
            <Label htmlFor="ef-cap">{t("capacity")}</Label>
            <Input
              id="ef-cap"
              type="number"
              min={1}
              value={capacity}
              onChange={(e) => setCapacity(e.target.value)}
              placeholder={t("capacityPlaceholder")}
            />
          </div>
        </div>
        <label className="flex items-center gap-2 text-sm text-foreground">
          <input
            type="checkbox"
            checked={isOnline}
            onChange={(e) => setIsOnline(e.target.checked)}
            className="h-4 w-4 rounded border-input"
          />
          {tf("isOnline")}
        </label>
        <div>
          <Label htmlFor="ef-cover">{t("coverImage")}</Label>
          <Input
            id="ef-cover"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={(e) => setCover(e.target.files?.[0] ?? null)}
          />
          <p className="mt-1 text-xs text-muted-foreground">{t("coverHint")}</p>
        </div>
        <div>
          <Label htmlFor="ef-status">{t("statusLabel")}</Label>
          <Select
            id="ef-status"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            {["draft", "published", "cancelled", "completed"].map((s) => (
              <option key={s} value={s}>
                {t(`status.${s}`)}
              </option>
            ))}
          </Select>
        </div>
        <Button
          type="submit"
          disabled={pending || !title.trim() || !description.trim()}
        >
          {pending ? t("saving") : isEdit ? t("save") : t("publish")}
        </Button>
      </form>
    </Card>
  );
}

function eventFormData(cover: File) {
  const fd = new FormData();
  fd.set("image", cover);
  return fd;
}
