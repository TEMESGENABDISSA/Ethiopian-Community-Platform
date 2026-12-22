"use client";

import { useState } from "react";
import { Link, useRouter } from "@/lib/i18n/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { updatePassword } from "@/app/actions/auth";

const schema = z.object({
  password: z.string().min(8, "Password must be at least 8 characters"),
});

export function ResetPasswordForm() {
  const t = useTranslations("auth");
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [pending, setPending] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: { password: "" },
  });

  async function onSubmit(values: z.infer<typeof schema>) {
    setPending(true);
    setError(null);
    const result = await updatePassword(values.password);
    setPending(false);
    if (result.error) {
      setError(result.error === "unauthenticated" ? t("invalidCredentials") : result.error);
    } else {
      setDone(true);
      setTimeout(() => router.replace("/account"), 1200);
    }
  }

  return (
    <Card className="p-6 sm:p-8">
      {done ? (
        <p className="text-center text-sm text-muted-foreground">{t("passwordUpdated")}</p>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
          <div>
            <Label htmlFor="rp-password">{t("newPassword")}</Label>
            <Input id="rp-password" type="password" autoComplete="new-password" {...register("password")} />
            {errors.password && <p className="mt-1 text-xs text-destructive">{errors.password.message}</p>}
          </div>
          {error && <p className="text-sm text-destructive">{error}</p>}
          <Button type="submit" size="lg" className="w-full" disabled={pending}>
            {pending ? "…" : t("updatePassword")}
          </Button>
          <p className="text-center text-sm">
            <Link href="/login" className="text-primary hover:underline">
              {t("backToLogin")}
            </Link>
          </p>
        </form>
      )}
    </Card>
  );
}
