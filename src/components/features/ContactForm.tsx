"use client";

import { useState } from "react";
import { Link } from "@/lib/i18n/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input, Select, Textarea } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/components/ui/toast";
import { siteConfig } from "@/lib/data/site";

const reasons = [
  "General Question",
  "Support",
  "Partnership",
  "City Ambassador",
  "City Launch",
  "Business Listing",
  "Safety Concern",
  "Privacy Request",
  "Account Deletion Request",
  "Other",
] as const;

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="mt-1 text-xs text-destructive">{message}</p>;
}

export function ContactForm() {
  const t = useTranslations("contact");
  const tf = useTranslations("forms");
  const [submitted, setSubmitted] = useState(false);
  const { toast } = useToast();

  const contactSchema = z.object({
    name: z.string().min(2, tf("nameRequired")),
    email: z.email(tf("invalidEmail")),
    reason: z.string().min(1, tf("selectReason")),
    message: z.string().min(10, tf("detailsRequired")),
    consent: z.literal(true, {
      error: tf("consentPrivacy"),
    }),
  });

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<z.infer<typeof contactSchema>>({
    resolver: zodResolver(contactSchema),
    defaultValues: { name: "", email: "", reason: "", message: "", consent: undefined },
  });

  function onSubmit() {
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
          {t.rich("submittedBody", {
            email: siteConfig.emails.safety,
            a: (chunks) => (
              <a
                href={`mailto:${siteConfig.emails.safety}`}
                className="font-medium text-primary hover:underline"
              >
                {chunks}
              </a>
            ),
          })}
        </p>
      </Card>
    );
  }

  return (
    <Card className="p-6 sm:p-8">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <Label htmlFor="ct-name">{t("name")}</Label>
            <Input id="ct-name" placeholder={t("namePlaceholder")} {...register("name")} />
            <FieldError message={errors.name?.message} />
          </div>
          <div>
            <Label htmlFor="ct-email">{t("email")}</Label>
            <Input id="ct-email" type="email" placeholder={t("emailPlaceholder")} {...register("email")} />
            <FieldError message={errors.email?.message} />
          </div>
        </div>

        <div>
          <Label htmlFor="ct-reason">{t("reason")}</Label>
          <Select id="ct-reason" {...register("reason")} defaultValue="">
            <option value="" disabled>
              {t("reasonPlaceholder")}
            </option>
            {reasons.map((r) => (
              <option key={r} value={r}>
                {t(`reasons.${r}`)}
              </option>
            ))}
          </Select>
          <FieldError message={errors.reason?.message} />
          <p className="mt-1 text-xs text-muted-foreground">
            {t("reasonHelp")}
          </p>
        </div>

        <div>
          <Label htmlFor="ct-message">{t("message")}</Label>
          <Textarea
            id="ct-message"
            rows={5}
            placeholder={t("messagePlaceholder")}
            {...register("message")}
          />
          <FieldError message={errors.message?.message} />
          <p className="mt-1 text-xs text-muted-foreground">
            {t.rich("safetyEvidence", {
              email: siteConfig.emails.safety,
              a: (chunks) => (
                <a
                  href={`mailto:${siteConfig.emails.safety}`}
                  className="text-primary hover:underline"
                >
                  {chunks}
                </a>
              ),
            })}
          </p>
        </div>

        <div>
          <label className="flex items-start gap-3 text-sm text-muted-foreground">
            <input type="checkbox" className="mt-0.5 h-4 w-4 rounded border-input" {...register("consent")} />
            <span>
              {t.rich("consent", {
                privacy: () => (
                  <Link href="/privacy" className="font-medium text-primary hover:underline">
                    {t("privacyPolicy")}
                  </Link>
                ),
              })}
            </span>
          </label>
          <FieldError message={errors.consent?.message} />
        </div>

        <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
          {t("send")}
        </Button>
        <p className="text-xs leading-5 text-muted-foreground">
          {t.rich("disclaimer", {
            safety: () => (
              <Link href="/safety" className="text-primary hover:underline">
                {t("safetyReporting")}
              </Link>
            ),
          })}
        </p>
      </form>
    </Card>
  );
}
