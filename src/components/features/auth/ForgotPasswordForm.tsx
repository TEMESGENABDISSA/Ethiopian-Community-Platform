"use client";

import { useState } from "react";
import { Link } from "@/lib/i18n/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { requestPasswordReset } from "@/app/actions/auth";

const schema = z.object({ email: z.email("Enter a valid email address") });

export function ForgotPasswordForm() {
  const t = useTranslations("auth");
  const [info, setInfo] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: { email: "" },
  });

  async function onSubmit(values: z.infer<typeof schema>) {
    setPending(true);
    const result = await requestPasswordReset(values.email);
    setPending(false);
    setInfo(result.info ?? result.error ?? null);
  }

  return (
    <Card className="p-6 sm:p-8">
      {info ? (
        <div className="text-center">
          <p className="text-sm text-muted-foreground">{info}</p>
          <Link href="/login" className="mt-4 inline-block text-sm font-semibold text-primary hover:underline">
            {t("backToLogin")}
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
          <div>
            <Label htmlFor="fp-email">{t("email")}</Label>
            <Input id="fp-email" type="email" autoComplete="email" {...register("email")} />
            {errors.email && <p className="mt-1 text-xs text-destructive">{t("emailInvalid")}</p>}
          </div>
          <Button type="submit" size="lg" className="w-full" disabled={pending}>
            {pending ? "…" : t("sendReset")}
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
