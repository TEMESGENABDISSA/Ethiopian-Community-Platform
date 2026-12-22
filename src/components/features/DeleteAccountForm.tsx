"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { cn } from "@/lib/utils";

const deleteSchema = z.object({
  email: z.email("Enter the email associated with your account"),
  username: z.string().optional(),
  accountType: z.enum(["Personal", "Business", "Not sure"]),
  details: z.string().optional(),
  consent: z.literal(true, {
    error: "Please confirm you understand this request is permanent",
  }),
});

type DeleteValues = z.infer<typeof deleteSchema>;

const inputClass =
  "min-h-11 w-full rounded-xl border border-input bg-card px-4 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="mt-1 text-xs text-destructive">{message}</p>;
}

export function DeleteAccountForm() {
  const [submitted, setSubmitted] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<DeleteValues>({
    resolver: zodResolver(deleteSchema),
    defaultValues: { email: "", username: "", accountType: "Not sure", details: "", consent: undefined },
  });

  function onSubmit() {
    setSubmitted(true);
  }

  if (submitted) {
    return (
      <div className="rounded-2xl border border-border bg-card p-8 text-center shadow-sm">
        <h3 className="text-lg font-semibold text-foreground">
          Request received format — pending backend.
        </h3>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          Account-deletion requests aren&apos;t wired to a backend yet, so
          nothing was submitted. Email{" "}
          <a href="mailto:privacy@smunicent.com" className="font-medium text-primary hover:underline">
            privacy@smunicent.com
          </a>{" "}
          to request deletion manually.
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
      <div>
        <label htmlFor="da-email" className="mb-1.5 block text-sm font-medium text-foreground">
          Email address associated with the account
        </label>
        <input id="da-email" type="email" className={inputClass} placeholder="you@example.com" {...register("email")} />
        <FieldError message={errors.email?.message} />
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="da-username" className="mb-1.5 block text-sm font-medium text-foreground">
            Username <span className="font-normal text-muted-foreground">(optional)</span>
          </label>
          <input id="da-username" className={inputClass} {...register("username")} />
        </div>
        <div>
          <label htmlFor="da-type" className="mb-1.5 block text-sm font-medium text-foreground">
            Account type <span className="font-normal text-muted-foreground">(optional)</span>
          </label>
          <select id="da-type" className={inputClass} {...register("accountType")}>
            <option>Personal</option>
            <option>Business</option>
            <option>Not sure</option>
          </select>
        </div>
      </div>
      <div>
        <label htmlFor="da-details" className="mb-1.5 block text-sm font-medium text-foreground">
          Additional information <span className="font-normal text-muted-foreground">(optional)</span>
        </label>
        <textarea
          id="da-details"
          rows={4}
          className={cn(inputClass, "min-h-24 py-3")}
          placeholder="Do not include passwords, 2FA codes, government IDs, or private documents."
          {...register("details")}
        />
      </div>
      <label className="flex items-start gap-3 text-sm text-muted-foreground">
        <input type="checkbox" className="mt-0.5 h-4 w-4 rounded border-input" {...register("consent")} />
        <span>
          I understand that this request is to permanently delete my Smunicent
          account and associated data after account ownership is verified.
        </span>
      </label>
      {errors.consent && <FieldError message={errors.consent.message} />}
      <button
        type="submit"
        disabled={isSubmitting}
        className={cn(
          "inline-flex min-h-12 w-full items-center justify-center rounded-xl px-6 text-base font-bold",
          "bg-destructive text-destructive-foreground transition-opacity hover:opacity-90 disabled:opacity-60",
        )}
      >
        Request Account Deletion
      </button>
    </form>
  );
}
