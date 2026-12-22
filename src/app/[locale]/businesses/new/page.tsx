import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { PageHero } from "@/components/features/PageHero";
import { BusinessForm } from "@/components/features/businesses/BusinessForm";
import { requireUser } from "@/lib/auth";
import {
  getBusinessCategories,
  getCityOptions,
} from "@/lib/marketplace/queries";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("businesses");
  return { title: t("newBusiness") };
}

export default async function NewBusinessPage() {
  const t = await getTranslations("businesses");
  await requireUser("/businesses/new");

  const [categories, cities] = await Promise.all([
    getBusinessCategories(),
    getCityOptions(),
  ]);

  return (
    <>
      <PageHero title={t("newBusiness")} />
      <section className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6">
        <BusinessForm categories={categories} cities={cities} />
      </section>
    </>
  );
}
