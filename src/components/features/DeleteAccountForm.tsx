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
import { useToast } from "@/components/ui/toast";
import { siteConfig } from "@/lib/data/site";

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="mt-1 text-xs text-destructive">{message}</p>;
}

export function DeleteAccountForm() {
  const t = useTranslations("deleteAccount");
  const tf = useTranslations("forms");
  const [submitted, setSubmitted] = useState(false);
  const { toast } = useToast();

  const deleteSchema = z.object({
    email: z.email(tf("invalidEmail")),
    username: z.string().optional(),
    accountType: z.enum(["Personal", "Business", "Not sure"]),
    details: z.string().optional(),
    consent: z.literal(true, {
      error: tf("permanentConsent"),
    }),
  });

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<z.infer<typeof deleteSchema>>({
    resolver: zodResolver(deleteSchema),
    defaultValues: { email: "", username: "", accountType: "Not sure", details: "", consent: undefined },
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
            email: siteConfig.emails.privacy,
            a: (chunks) => (
              <a
                href={`mailto:${siteConfig.emails.privacy}`}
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
        <div>
          <Label htmlFor="da-email">{t("email")}</Label>
          <Input id="da-email" type="email" placeholder="you@example.com" {...register("email")} />
          <FieldError message={errors.email?.message} />
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <Label htmlFor="da-username">
              {t("username")} <span className="font-normal text-muted-foreground">{t("optional")}</span>
            </Label>
            <Input id="da-username" {...register("username")} />
          </div>
          <div>
            <Label htmlFor="da-type">
              {t("accountType")} <span className="font-normal text-muted-foreground">{t("optional")}</span>
            </Label>
            <Select id="da-type" {...register("accountType")}>
              <option value="Personal">{t("typePersonal")}</option>
              <option value="Business">{t("typeBusiness")}</option>
              <option value="Not sure">{t("typeNotSure")}</option>
            </Select>
          </div>
        </div>
        <div>
          <Label htmlFor="da-details">
            {t("details")} <span className="font-normal text-muted-foreground">{t("optional")}</span>
          </Label>
          <Textarea
            id="da-details"
            rows={4}
            placeholder={t("detailsPlaceholder")}
            {...register("details")}
          />
        </div>
        <div>
          <label className="flex items-start gap-3 text-sm text-muted-foreground">
            <input type="checkbox" className="mt-0.5 h-4 w-4 rounded border-input" {...register("consent")} />
            <span>{t("consent")}</span>
          </label>
          <FieldError message={errors.consent?.message} />
        </div>
        <Button type="submit" variant="destructive" size="lg" className="w-full" disabled={isSubmitting}>
          {t("submit")}
        </Button>
      </form>
    </Card>
  );
}
