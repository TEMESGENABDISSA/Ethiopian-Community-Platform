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
import { signUp } from "@/app/actions/auth";

const schema = z.object({
  displayName: z.string().min(2, "Required"),
  email: z.email("Enter a valid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

export function RegisterForm() {
  const t = useTranslations("auth");
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: { displayName: "", email: "", password: "" },
  });

  async function onSubmit(values: z.infer<typeof schema>) {
    setPending(true);
    setError(null);
    const result = await signUp(values);
    setPending(false);
    if (result.error) setError(result.error);
    else setInfo(result.info ?? t("checkEmail"));
  }

  if (info) {
    return (
      <Card className="p-8 text-center">
        <h3 className="text-lg font-semibold text-foreground">{t("checkEmail")}</h3>
        <p className="mt-2 text-sm text-muted-foreground">{info}</p>
        <Link href="/login" className="mt-4 inline-block text-sm font-semibold text-primary hover:underline">
          {t("backToLogin")}
        </Link>
      </Card>
    );
  }

  return (
    <Card className="p-6 sm:p-8">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
        <div>
          <Label htmlFor="rg-name">{t("displayName")}</Label>
          <Input id="rg-name" autoComplete="name" {...register("displayName")} />
          {errors.displayName && <p className="mt-1 text-xs text-destructive">{t("required")}</p>}
        </div>
        <div>
          <Label htmlFor="rg-email">{t("email")}</Label>
          <Input id="rg-email" type="email" autoComplete="email" {...register("email")} />
          {errors.email && <p className="mt-1 text-xs text-destructive">{t("emailInvalid")}</p>}
        </div>
        <div>
          <Label htmlFor="rg-password">{t("password")}</Label>
          <Input id="rg-password" type="password" autoComplete="new-password" {...register("password")} />
          {errors.password && <p className="mt-1 text-xs text-destructive">{errors.password.message}</p>}
        </div>
        {error && <p className="text-sm text-destructive">{error}</p>}
        <Button type="submit" size="lg" className="w-full" disabled={pending}>
          {pending ? t("signUp") + "…" : t("signUp")}
        </Button>
        <p className="text-center text-sm text-muted-foreground">
          {t("haveAccount")}{" "}
          <Link href="/login" className="font-medium text-primary hover:underline">
            {t("signIn")}
          </Link>
        </p>
      </form>
    </Card>
  );
}
