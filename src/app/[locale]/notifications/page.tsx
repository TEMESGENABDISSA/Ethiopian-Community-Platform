import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { PageHero } from "@/components/features/PageHero";
import { NotificationsList } from "@/components/features/messages/NotificationsList";
import { requireUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { getNotifications } from "@/lib/messages/queries";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("notifications");
  return { title: t("title") };
}

async function NotificationsBody() {
  const supabase = await createClient();
  const notifications = await getNotifications(supabase);
  return <NotificationsList notifications={notifications} />;
}

export default async function NotificationsPage() {
  const t = await getTranslations("notifications");
  await requireUser("/notifications");

  return (
    <>
      <PageHero title={t("title")} subtitle={t("subtitle")} />
      <section className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6">
        <Suspense
          fallback={
            <div className="h-64 animate-pulse bg-accent/40" aria-hidden="true" />
          }
        >
          <NotificationsBody />
        </Suspense>
      </section>
    </>
  );
}
