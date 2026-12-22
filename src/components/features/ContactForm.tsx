"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { siteConfig } from "@/lib/data/site";
import { cn } from "@/lib/utils";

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

const contactSchema = z.object({
  name: z.string().min(2, "Enter the name we should use in our reply"),
  email: z.email("Enter a valid email address"),
  reason: z.string().min(1, "Select a reason"),
  message: z.string().min(10, "Please include a few details"),
  consent: z.literal(true, {
    error: "Please acknowledge the Privacy Policy",
  }),
});

type ContactValues = z.infer<typeof contactSchema>;

const inputClass =
  "min-h-11 w-full rounded-xl border border-input bg-card px-4 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="mt-1 text-xs text-destructive">{message}</p>;
}

export function ContactForm() {
  const [submitted, setSubmitted] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ContactValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: { name: "", email: "", reason: "", message: "", consent: undefined },
  });

  function onSubmit() {
    setSubmitted(true);
  }

  if (submitted) {
    return (
      <div className="rounded-2xl border border-border bg-card p-8 text-center shadow-sm">
        <h3 className="text-lg font-semibold text-foreground">
          Message noted.
        </h3>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          The contact backend isn&apos;t connected yet, so this message
          wasn&apos;t delivered. For safety reports email{" "}
          <a href={`mailto:${siteConfig.emails.safety}`} className="font-medium text-primary hover:underline">
            {siteConfig.emails.safety}
          </a>{" "}
          directly.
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
          <label htmlFor="ct-name" className="mb-1.5 block text-sm font-medium text-foreground">
            Name
          </label>
          <input id="ct-name" className={inputClass} placeholder="Your name" {...register("name")} />
          <FieldError message={errors.name?.message} />
        </div>
        <div>
          <label htmlFor="ct-email" className="mb-1.5 block text-sm font-medium text-foreground">
            Email
          </label>
          <input id="ct-email" type="email" className={inputClass} placeholder="you@example.com" {...register("email")} />
          <FieldError message={errors.email?.message} />
        </div>
      </div>

      <div>
        <label htmlFor="ct-reason" className="mb-1.5 block text-sm font-medium text-foreground">
          Reason
        </label>
        <select id="ct-reason" className={inputClass} {...register("reason")} defaultValue="">
          <option value="" disabled>
            Select a reason
          </option>
          {reasons.map((r) => (
            <option key={r} value={r}>
              {r}
            </option>
          ))}
        </select>
        <FieldError message={errors.reason?.message} />
        <p className="mt-1 text-xs text-muted-foreground">
          This helps us route your message.
        </p>
      </div>

      <div>
        <label htmlFor="ct-message" className="mb-1.5 block text-sm font-medium text-foreground">
          Message
        </label>
        <textarea
          id="ct-message"
          rows={5}
          className={cn(inputClass, "min-h-28 py-3")}
          placeholder="Include details that help us understand your request."
          {...register("message")}
        />
        <FieldError message={errors.message?.message} />
        <p className="mt-1 text-xs text-muted-foreground">
          Send supporting safety evidence to{" "}
          <a href={`mailto:${siteConfig.emails.safety}`} className="text-primary hover:underline">
            {siteConfig.emails.safety}
          </a>
          .
        </p>
      </div>

      <label className="flex items-start gap-3 text-sm text-muted-foreground">
        <input type="checkbox" className="mt-0.5 h-4 w-4 rounded border-input" {...register("consent")} />
        <span>
          I have read and understand the{" "}
          <Link href="/privacy" className="font-medium text-primary hover:underline">Privacy Policy</Link>.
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
        Send Message
      </button>
      <p className="text-xs leading-5 text-muted-foreground">
        Community participation is limited to adults 18 and older. For safety
        reporting details, visit{" "}
        <Link href="/safety" className="text-primary hover:underline">Safety &amp; Reporting</Link>.
        This form and our inboxes are not monitored continuously and are not for
        emergencies.
      </p>
    </form>
  );
}
