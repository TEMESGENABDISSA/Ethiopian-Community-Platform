"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { cn } from "@/lib/utils";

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

const inputClass =
  "min-h-11 w-full rounded-xl border border-input bg-card px-4 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="mt-1 text-xs text-destructive">{message}</p>;
}

export function WaitlistForm({
  defaultCity,
  defaultCountry,
}: {
  defaultCity?: string;
  defaultCountry?: string;
}) {
  const [submitted, setSubmitted] = useState(false);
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
  }

  if (submitted) {
    return (
      <div className="rounded-2xl border border-border bg-card p-8 text-center shadow-sm">
        <h3 className="text-lg font-semibold text-foreground">
          You&apos;re on the list — almost.
        </h3>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          Submissions aren&apos;t connected to a backend yet. Your interest in{" "}
          {defaultCity ? `${defaultCity}` : "Smunicent"} has been noted; the
          live waitlist ships with the backend phase.
        </p>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="space-y-5 rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-8"
      noValidate
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="wl-name" className="mb-1.5 block text-sm font-medium text-foreground">
            Full name
          </label>
          <input id="wl-name" className={inputClass} placeholder="Your name" {...register("fullName")} />
          <FieldError message={errors.fullName?.message} />
        </div>
        <div>
          <label htmlFor="wl-email" className="mb-1.5 block text-sm font-medium text-foreground">
            Email
          </label>
          <input id="wl-email" type="email" className={inputClass} placeholder="you@example.com" {...register("email")} />
          <FieldError message={errors.email?.message} />
        </div>
        <div>
          <label htmlFor="wl-city" className="mb-1.5 block text-sm font-medium text-foreground">
            City
          </label>
          <input id="wl-city" className={inputClass} placeholder="e.g. Dallas" {...register("city")} />
          <FieldError message={errors.city?.message} />
        </div>
        <div>
          <label htmlFor="wl-country" className="mb-1.5 block text-sm font-medium text-foreground">
            Country
          </label>
          <input id="wl-country" className={inputClass} placeholder="e.g. United States" {...register("country")} />
          <FieldError message={errors.country?.message} />
        </div>
      </div>

      <label className="flex items-start gap-3 text-sm text-muted-foreground">
        <input type="checkbox" className="mt-0.5 h-4 w-4 rounded border-input" {...register("updates")} />
        <span>I would also like to receive optional Smunicent product and early-access updates.</span>
      </label>

      <label className="flex items-start gap-3 text-sm text-muted-foreground">
        <input type="checkbox" className="mt-0.5 h-4 w-4 rounded border-input" {...register("adult")} />
        <span>I confirm that I am at least 18 years old.</span>
      </label>
      {errors.adult && <FieldError message={errors.adult.message} />}

      <label className="flex items-start gap-3 text-sm text-muted-foreground">
        <input type="checkbox" className="mt-0.5 h-4 w-4 rounded border-input" {...register("consent")} />
        <span>
          I have read and understand the{" "}
          <Link href="/privacy" className="font-medium text-primary hover:underline">Privacy Policy</Link>{" "}
          and{" "}
          <Link href="/terms" className="font-medium text-primary hover:underline">Terms of Use</Link>.
        </span>
      </label>
      {errors.consent && <FieldError message={errors.consent.message} />}

      <button
        type="submit"
        disabled={isSubmitting}
        className={cn(
          "inline-flex min-h-12 w-full items-center justify-center rounded-xl px-6 text-base font-bold text-white",
          "bg-[linear-gradient(135deg,#5EC8F8_0%,#2563EB_55%,#123FD8_100%)] shadow-[0_14px_30px_rgba(37,99,235,0.28)]",
          "transition-all duration-200 hover:-translate-y-px hover:shadow-[0_18px_38px_rgba(37,99,235,0.34)] disabled:opacity-60",
        )}
      >
        Join the Waitlist
      </button>
      <p className="text-center text-xs leading-5 text-muted-foreground">
        By submitting, you agree that Smunicent may use this information to
        manage your city interest and send updates about the selected city.
      </p>
    </form>
  );
}

