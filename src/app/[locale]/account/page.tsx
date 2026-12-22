import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { PageHero } from "@/components/features/PageHero";
import { ProfileForm } from "@/components/features/account/ProfileForm";
import { AvatarUpload } from "@/components/features/account/AvatarUpload";
import { PasswordChangeForm } from "@/components/features/account/PasswordChangeForm";
import { SignOutButton } from "@/components/features/account/SignOutButton";
import { Badge } from "@/components/ui/badge";
import { Link } from "@/lib/i18n/navigation";
import { buttonVariants } from "@/components/ui/button";
import { requireUser, getRoles } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("metadata");
  return { title: t("account") };
}

export default async function AccountPage() {
  const user = await requireUser("/account");
  const t = await getTranslations("account");
  const tMeta = await getTranslations("metadata");
  const tJobs = await getTranslations("jobs");
  const supabase = await createClient();

  const [profileRes, roles, citiesRes] = await Promise.all([
    supabase
      .from("profiles")
      .select("display_name, username, bio_i18n, avatar_path, primary_city_id")
      .eq("id", user.id)
      .maybeSingle(),
    getRoles(user.id),
    supabase.from("cities").select("id, name").order("name"),
  ]);

  const profile = profileRes.data;
  const bio = (profile?.bio_i18n as Record<string, string> | null)?.en ?? "";
  const cities = (citiesRes.data ?? []).map((c) => ({
    id: c.id as string,
    name: c.name as string,
  }));

  return (
    <>
      <PageHero title={t("title")} subtitle={t("subtitle")} />
      <section className="mx-auto w-full max-w-3xl space-y-6 px-4 py-12 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="text-sm text-muted-foreground">
            {t("signedInAs")}{" "}
            <span className="font-medium text-foreground">{user.email}</span>
          </div>
          <div className="flex items-center gap-2">
            {roles.map((role) => (
              <Badge key={role} variant="gold">
                {t(`roles.${role}`)}
              </Badge>
            ))}
            <SignOutButton />
          </div>
        </div>

        <AvatarUpload currentUrl={profile?.avatar_path ?? null} />
        <ProfileForm
          initial={{
            displayName: profile?.display_name ?? "",
            username: profile?.username ?? "",
            bio,
            cityId: profile?.primary_city_id ?? "",
          }}
          cities={cities}
        />
        <PasswordChangeForm />

        <section className="rounded-2xl border border-border bg-card p-6 shadow-card">
          <h2 className="text-lg font-semibold text-foreground">
            {tJobs("title")}
          </h2>
          <div className="mt-4 flex flex-wrap gap-2">
            {(
              [
                ["/jobs", "jobs"],
                ["/jobs/saved", "savedJobs"],
                ["/jobs/applications", "applications"],
                ["/candidate", "candidate"],
                ["/companies", "companies"],
                ["/employer", "employer"],
              ] as const
            ).map(([href, key]) => (
              <Link
                key={href}
                href={href}
                className={buttonVariants({ variant: "outline", size: "sm" })}
              >
                {tMeta(key)}
              </Link>
            ))}
          </div>
        </section>
      </section>
    </>
  );
}
