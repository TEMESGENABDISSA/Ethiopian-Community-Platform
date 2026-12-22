"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input, Select, Textarea } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { updateProfile } from "@/app/actions/auth";
import { useToast } from "@/components/ui/toast";

const schema = z.object({
  displayName: z.string().min(1, "Required"),
  username: z
    .string()
    .regex(/^[a-zA-Z0-9._]{2,30}$/, "Invalid username")
    .or(z.literal("")),
  bio: z.string().max(500, "Too long"),
  cityId: z.string(),
});

export type ProfileInitial = {
  displayName: string;
  username: string;
  bio: string;
  cityId: string;
};

export function ProfileForm({
  initial,
  cities,
}: {
  initial: ProfileInitial;
  cities: { id: string; name: string }[];
}) {
  const t = useTranslations("account");
  const { toast } = useToast();
  const [pending, setPending] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: initial,
  });

  async function onSubmit(values: z.infer<typeof schema>) {
    setPending(true);
    const result = await updateProfile({
      displayName: values.displayName,
      username: values.username,
      bio: values.bio,
      cityId: values.cityId || null,
    });
    setPending(false);
    toast(result.error ?? t("saved"), result.error ? "error" : "success");
  }

  return (
    <Card className="p-6">
      <h2 className="text-lg font-semibold text-foreground">{t("profileSection")}</h2>
      <form onSubmit={handleSubmit(onSubmit)} className="mt-4 space-y-4" noValidate>
        <div>
          <Label htmlFor="pf-name">{t("displayName")}</Label>
          <Input id="pf-name" {...register("displayName")} />
          {errors.displayName && <p className="mt-1 text-xs text-destructive">{t("required") ?? "Required"}</p>}
        </div>
        <div>
          <Label htmlFor="pf-username">{t("username")}</Label>
          <Input id="pf-username" {...register("username")} />
          <p className="mt-1 text-xs text-muted-foreground">{t("usernameHint")}</p>
          {errors.username && <p className="mt-1 text-xs text-destructive">{errors.username.message}</p>}
        </div>
        <div>
          <Label htmlFor="pf-bio">{t("bio")}</Label>
          <Textarea
            id="pf-bio"
            rows={3}
            placeholder={t("bioPlaceholder")}
            {...register("bio")}
          />
        </div>
        {cities.length > 0 && (
          <div>
            <Label htmlFor="pf-city">{t("city")}</Label>
            <Select id="pf-city" {...register("cityId")}>
              <option value="">{t("cityNone")}</option>
              {cities.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </Select>
          </div>
        )}
        <Button type="submit" disabled={pending}>
          {pending ? "…" : t("saveProfile")}
        </Button>
      </form>
    </Card>
  );
}
