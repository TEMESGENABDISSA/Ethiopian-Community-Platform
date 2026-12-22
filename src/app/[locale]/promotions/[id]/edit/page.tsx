import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { PageHero } from "@/components/features/PageHero";
import { PromotionForm } from "@/components/features/promotions/PromotionForm";
import { requireUser } from "@/lib/auth";
import { getMyBusinesses, getPromotion } from "@/lib/marketplace/queries";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("promotions");
  return { title: t("editPromotion") };
}

export default async function EditPromotionPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const t = await getTranslations("promotions");
  const user = await requireUser(`/promotions/${id}/edit`);
  const promotion = await getPromotion(id);
  if (!promotion || !promotion.isOwner) notFound();

  const businesses = await getMyBusinesses(user.id);

  return (
    <>
      <PageHero title={t("editPromotion")} />
      <section className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6">
        <PromotionForm
          businesses={businesses.map((b) => ({ id: b.id, name: b.name }))}
          initial={{
            id: promotion.id,
            businessId: promotion.businessId,
            title: promotion.title,
            body: promotion.body,
            kind: promotion.kind,
            startsAt: promotion.startsAt ?? "",
            endsAt: promotion.endsAt ?? "",
            status: promotion.status,
          }}
        />
      </section>
    </>
  );
}
