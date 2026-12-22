import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { PageHero } from "@/components/features/PageHero";
import { BusinessForm } from "@/components/features/businesses/BusinessForm";
import { requireUser } from "@/lib/auth";
import {
  getBusinessBySlug,
  getBusinessCategories,
  getCityOptions,
} from "@/lib/marketplace/queries";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("businesses");
  return { title: t("editBusiness") };
}

export default async function EditBusinessPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const t = await getTranslations("businesses");
  await requireUser(`/businesses/${slug}/edit`);
  const business = await getBusinessBySlug(slug);
  if (!business || !business.isOwner) notFound();

  const [categories, cities] = await Promise.all([
    getBusinessCategories(),
    getCityOptions(),
  ]);

  return (
    <>
      <PageHero title={t("editBusiness")} />
      <section className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6">
        <BusinessForm
          categories={categories}
          cities={cities}
          initial={{
            id: business.id,
            name: business.name,
            description: business.description,
            phone: business.phone ?? "",
            website: business.website ?? "",
            categoryId: business.categoryId ?? "",
            cityId: business.cityId ?? "",
          }}
        />
      </section>
    </>
  );
}
