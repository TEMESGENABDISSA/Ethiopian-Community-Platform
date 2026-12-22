"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input, Select, Textarea } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/components/ui/toast";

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

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="mt-1 text-xs text-destructive">{message}</p>;
}

export function DeleteAccountForm() {
  const [submitted, setSubmitted] = useState(false);
  const { toast } = useToast();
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
    toast("Deletion requests aren't wired yet — email privacy@smunicent.com instead.", "info");
  }

  if (submitted) {
    return (
      <Card className="p-8 text-center">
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
      </Card>
    );
  }

  return (
    <Card className="p-6 sm:p-8">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
        <div>
          <Label htmlFor="da-email">Email address associated with the account</Label>
          <Input id="da-email" type="email" placeholder="you@example.com" {...register("email")} />
          <FieldError message={errors.email?.message} />
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <Label htmlFor="da-username">
              Username <span className="font-normal text-muted-foreground">(optional)</span>
            </Label>
            <Input id="da-username" {...register("username")} />
          </div>
          <div>
            <Label htmlFor="da-type">
              Account type <span className="font-normal text-muted-foreground">(optional)</span>
            </Label>
            <Select id="da-type" {...register("accountType")}>
              <option>Personal</option>
              <option>Business</option>
              <option>Not sure</option>
            </Select>
          </div>
        </div>
        <div>
          <Label htmlFor="da-details">
            Additional information <span className="font-normal text-muted-foreground">(optional)</span>
          </Label>
          <Textarea
            id="da-details"
            rows={4}
            placeholder="Do not include passwords, 2FA codes, government IDs, or private documents."
            {...register("details")}
          />
        </div>
        <div>
          <label className="flex items-start gap-3 text-sm text-muted-foreground">
            <input type="checkbox" className="mt-0.5 h-4 w-4 rounded border-input" {...register("consent")} />
            <span>
              I understand that this request is to permanently delete my
              Smunicent account and associated data after account ownership is
              verified.
            </span>
          </label>
          <FieldError message={errors.consent?.message} />
        </div>
        <Button type="submit" variant="destructive" size="lg" className="w-full" disabled={isSubmitting}>
          Request Account Deletion
        </Button>
      </form>
    </Card>
  );
}
