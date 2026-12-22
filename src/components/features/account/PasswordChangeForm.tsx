"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { updatePassword } from "@/app/actions/auth";
import { useToast } from "@/components/ui/toast";

const schema = z.object({
  password: z.string().min(8, "Password must be at least 8 characters"),
});

export function PasswordChangeForm() {
  const t = useTranslations("account");
  const { toast } = useToast();
  const [pending, setPending] = useState(false);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: { password: "" },
  });

  async function onSubmit(values: z.infer<typeof schema>) {
    setPending(true);
    const result = await updatePassword(values.password);
    setPending(false);
    if (result.error) {
      toast(result.error, "error");
    } else {
      toast(t("passwordUpdated"), "success");
      reset();
    }
  }

  return (
    <Card className="p-6">
      <h2 className="text-lg font-semibold text-foreground">{t("securitySection")}</h2>
      <form onSubmit={handleSubmit(onSubmit)} className="mt-4 space-y-4" noValidate>
        <div>
          <Label htmlFor="pw-new">{t("newPassword")}</Label>
          <Input id="pw-new" type="password" autoComplete="new-password" {...register("password")} />
          {errors.password && <p className="mt-1 text-xs text-destructive">{errors.password.message}</p>}
        </div>
        <Button type="submit" variant="outline" disabled={pending}>
          {pending ? "…" : t("updatePassword")}
        </Button>
      </form>
    </Card>
  );
}
