"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/components/ui/toast";

const waitlistSchema = z.object({
  fullName: z.string().min(2, "Please enter your name"),
  email: z.email("Enter a valid email address"),
  city: z.string().min(1, "Tell us your city"),
  country: z.string().min(1, "Tell us your country"),
  updates: z.boolean(),
  adult: z.literal(true, {
    error: "You must be at least 18 years old",
  }),
  consent: z.literal(true, {
    error: "Please accept the Privacy Policy and Terms of Use",
  }),
});

type WaitlistValues = z.infer<typeof waitlistSchema>;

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
  const [submitted, setSubmitted] = useState(false);
  const { toast } = useToast();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<WaitlistValues>({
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
    toast("Waitlist backend isn't connected yet — your entry wasn't saved.", "info");
  }

  if (submitted) {
    return (
      <Card className="p-8 text-center">
        <h3 className="text-lg font-semibold text-foreground">
          You&apos;re on the list — almost.
        </h3>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          Submissions aren&apos;t connected to a backend yet. Your interest in{" "}
          {defaultCity ? `${defaultCity}` : "Smunicent"} has been noted; the
          live waitlist ships with the backend phase.
        </p>
      </Card>
    );
  }

  return (
    <Card className="p-6 sm:p-8" >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <Label htmlFor="wl-name">Full name</Label>
            <Input id="wl-name" placeholder="Your name" {...register("fullName")} />
            <FieldError message={errors.fullName?.message} />
          </div>
          <div>
            <Label htmlFor="wl-email">Email</Label>
            <Input id="wl-email" type="email" placeholder="you@example.com" {...register("email")} />
            <FieldError message={errors.email?.message} />
          </div>
          <div>
            <Label htmlFor="wl-city">City</Label>
            <Input id="wl-city" placeholder="e.g. Dallas" {...register("city")} />
            <FieldError message={errors.city?.message} />
          </div>
          <div>
            <Label htmlFor="wl-country">Country</Label>
            <Input id="wl-country" placeholder="e.g. United States" {...register("country")} />
            <FieldError message={errors.country?.message} />
          </div>
        </div>

        <label className={consentRow}>
          <input type="checkbox" className={consentInput} {...register("updates")} />
          <span>I would also like to receive optional Smunicent product and early-access updates.</span>
        </label>

        <div>
          <label className={consentRow}>
            <input type="checkbox" className={consentInput} {...register("adult")} />
            <span>I confirm that I am at least 18 years old.</span>
          </label>
          <FieldError message={errors.adult?.message} />
        </div>

        <div>
          <label className={consentRow}>
            <input type="checkbox" className={consentInput} {...register("consent")} />
            <span>
              I have read and understand the{" "}
              <Link href="/privacy" className="font-medium text-primary hover:underline">Privacy Policy</Link>{" "}
              and{" "}
              <Link href="/terms" className="font-medium text-primary hover:underline">Terms of Use</Link>.
            </span>
          </label>
          <FieldError message={errors.consent?.message} />
        </div>

        <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
          Join the Waitlist
        </Button>
        <p className="text-center text-xs leading-5 text-muted-foreground">
          By submitting, you agree that Smunicent may use this information to
          manage your city interest and send updates about the selected city.
        </p>
      </form>
    </Card>
  );
}
