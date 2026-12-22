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
import { useToast } from "@/components/ui/toast";

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="mt-1 text-xs text-destructive">{message}</p>;
}

const consentRow =
  "flex items-start gap-3 text-sm text-muted-foreground";
const consentInput = "mt-0.5 h-4 w-4 rounded border-input";

export function WaitlistForm({
  defaultCity,
  defaultCountry,
}: {
  defaultCity?: string;
  defaultCountry?: string;
}) {
  const t = useTranslations("waitlist");
  const tf = useTranslations("forms");
  const [submitted, setSubmitted] = useState(false);
  const { toast } = useToast();

  const waitlistSchema = z.object({
    fullName: z.string().min(2, tf("required")),
    email: z.email(tf("invalidEmail")),
    city: z.string().min(1, tf("cityRequired")),
    country: z.string().min(1, tf("countryRequired")),
    updates: z.boolean(),
    adult: z.literal(true, {
      error: tf("adultRequired"),
    }),
    consent: z.literal(true, {
      error: tf("consentTerms"),
    }),
  });

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<z.infer<typeof waitlistSchema>>({
    resolver: zodResolver(waitlistSchema),
    defaultValues: {
      fullName: "",
      email: "",
      city: defaultCity ?? "",
      country: defaultCountry ?? "",
      updates: false,
      adult: undefined,
      consent: undefined,
    },
  });

  function onSubmit() {
    // Backend submission is wired in the backend phase; keep the UI honest.
    setSubmitted(true);
    toast(tf("backendPending"), "info");
  }

  if (submitted) {
    return (
      <Card className="p-8 text-center">
        <h3 className="text-lg font-semibold text-foreground">
          {t("submittedTitle")}
        </h3>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          {t("submittedBody", { city: defaultCity ?? "Smunicent" })}
        </p>
      </Card>
    );
  }

  return (
    <Card className="p-6 sm:p-8" >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <Label htmlFor="wl-name">{t("fullName")}</Label>
            <Input id="wl-name" placeholder={t("fullNamePlaceholder")} {...register("fullName")} />
            <FieldError message={errors.fullName?.message} />
          </div>
          <div>
            <Label htmlFor="wl-email">{t("email")}</Label>
            <Input id="wl-email" type="email" placeholder={t("emailPlaceholder")} {...register("email")} />
            <FieldError message={errors.email?.message} />
          </div>
          <div>
            <Label htmlFor="wl-city">{t("city")}</Label>
            <Input id="wl-city" placeholder={t("cityPlaceholder")} {...register("city")} />
            <FieldError message={errors.city?.message} />
          </div>
          <div>
            <Label htmlFor="wl-country">{t("country")}</Label>
            <Input id="wl-country" placeholder={t("countryPlaceholder")} {...register("country")} />
            <FieldError message={errors.country?.message} />
          </div>
        </div>

        <label className={consentRow}>
          <input type="checkbox" className={consentInput} {...register("updates")} />
          <span>{t("updatesOptIn")}</span>
        </label>

        <div>
          <label className={consentRow}>
            <input type="checkbox" className={consentInput} {...register("adult")} />
            <span>{t("adultConfirm")}</span>
          </label>
          <FieldError message={errors.adult?.message} />
        </div>

        <div>
          <label className={consentRow}>
            <input type="checkbox" className={consentInput} {...register("consent")} />
            <span>
              {t.rich("consent", {
                privacy: () => (
                  <Link href="/privacy" className="font-medium text-primary hover:underline">
                    {t("privacyPolicy")}
                  </Link>
                ),
                terms: () => (
                  <Link href="/terms" className="font-medium text-primary hover:underline">
                    {t("termsOfUse")}
                  </Link>
                ),
              })}
            </span>
          </label>
          <FieldError message={errors.consent?.message} />
        </div>

        <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
          {t("submit")}
        </Button>
        <p className="text-center text-xs leading-5 text-muted-foreground">
          {t("submitNote")}
        </p>
      </form>
    </Card>
  );
}
