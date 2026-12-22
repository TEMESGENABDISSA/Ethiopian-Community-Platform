"use client";

import { useState } from "react";
import { useRouter } from "@/lib/i18n/navigation";
import { useLocale, useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input, Select, Textarea } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createBusiness, updateBusiness } from "@/app/actions/marketplace";
import { useToast } from "@/components/ui/toast";

export type BusinessFormInitial = {
  id?: string;
  name: string;
  description: string;
  phone: string;
  website: string;
  categoryId: string;
  cityId: string;
};

export function BusinessForm({
  categories,
  cities,
  initial,
}: {
  categories: { id: string; name: string }[];
  cities: { id: string; name: string }[];
  initial?: BusinessFormInitial;
}) {
  const tf = useTranslations("businesses.form");
  const locale = useLocale();
  const router = useRouter();
  const { toast } = useToast();
  const isEdit = Boolean(initial?.id);

  const [name, setName] = useState(initial?.name ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [phone, setPhone] = useState(initial?.phone ?? "");
  const [website, setWebsite] = useState(initial?.website ?? "");
  const [categoryId, setCategoryId] = useState(initial?.categoryId ?? "");
  const [cityId, setCityId] = useState(initial?.cityId ?? "");
  const [logo, setLogo] = useState<File | null>(null);
  const [cover, setCover] = useState<File | null>(null);
  const [pending, setPending] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setPending(true);
    const payload = {
      name,
      description,
      phone,
      website,
      categoryId: categoryId || null,
      cityId: cityId || null,
      locale,
    };
    const fd = new FormData();
    if (logo) fd.set("logo", logo);
    if (cover) fd.set("cover", cover);
    const hasFiles = logo || cover;
    const result = isEdit
      ? await updateBusiness(initial!.id!, payload, hasFiles ? fd : undefined)
      : await createBusiness(payload, hasFiles ? fd : undefined);
    setPending(false);
    if (result.error) {
      toast(result.error, "error");
      return;
    }
    toast(isEdit ? tf("saved") : tf("created"), "success");
    router.push(isEdit ? "/business/mine" : "/business/mine");
    router.refresh();
  }

  return (
    <Card className="p-6">
      <form onSubmit={submit} className="space-y-5">
        <div>
          <Label htmlFor="bf-name">{tf("name")}</Label>
          <Input
            id="bf-name"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>
        <div>
          <Label htmlFor="bf-desc">{tf("description")}</Label>
          <Textarea
            id="bf-desc"
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="bf-phone">{tf("phone")}</Label>
            <Input
              id="bf-phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </div>
          <div>
            <Label htmlFor="bf-web">{tf("website")}</Label>
            <Input
              id="bf-web"
              type="url"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
              placeholder="https://"
            />
          </div>
          <div>
            <Label htmlFor="bf-cat">{tf("category")}</Label>
            <Select
              id="bf-cat"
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
            <Label htmlFor="bf-city">{tf("city")}</Label>
            <Select
              id="bf-city"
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
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="bf-logo">{tf("logo")}</Label>
            <Input
              id="bf-logo"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(e) => setLogo(e.target.files?.[0] ?? null)}
            />
          </div>
          <div>
            <Label htmlFor="bf-cover">{tf("cover")}</Label>
            <Input
              id="bf-cover"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(e) => setCover(e.target.files?.[0] ?? null)}
            />
          </div>
        </div>
        <p className="text-xs text-muted-foreground">{tf("imageHint")}</p>
        <Button type="submit" disabled={pending || !name.trim()}>
          {pending ? tf("saving") : isEdit ? tf("save") : tf("create")}
        </Button>
      </form>
    </Card>
  );
}
