import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { PageHero } from "@/components/features/PageHero";
import { PromotionForm } from "@/components/features/promotions/PromotionForm";
import { requireUser } from "@/lib/auth";
import { getMyBusinesses } from "@/lib/marketplace/queries";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("promotions");
  return { title: t("newPromotion") };
}

export default async function NewPromotionPage() {
  const t = await getTranslations("promotions");
  const user = await requireUser("/promotions/new");
  const businesses = await getMyBusinesses(user.id);

  return (
    <>
      <PageHero title={t("newPromotion")} />
      <section className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6">
        <PromotionForm
          businesses={businesses.map((b) => ({ id: b.id, name: b.name }))}
        />
      </section>
    </>
  );
}
