import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { PageHero } from "@/components/features/PageHero";
import { BusinessCard } from "@/components/features/businesses/BusinessCard";
import { Pagination } from "@/components/features/community/Pagination";
import { Input, Select } from "@/components/ui/input";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  getBusinesses,
  getBusinessCategories,
  getCityOptions,
  MARKET_PAGE_SIZE,
} from "@/lib/marketplace/queries";
import { getUser } from "@/lib/auth";
import { Link } from "@/lib/i18n/navigation";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("metadata");
  return { title: t("businesses") };
}

type SearchParams = Promise<{
  q?: string;
  category?: string;
  city?: string;
  page?: string;
}>;

async function BusinessesBody({ searchParams }: { searchParams: SearchParams }) {
  const t = await getTranslations("businesses");
  const sp = await searchParams;
  const page = Math.max(1, parseInt(sp.page ?? "1", 10) || 1);
  const user = await getUser();

  const [categories, cities, { items, total }] = await Promise.all([
    getBusinessCategories(),
    getCityOptions(),
    getBusinesses({ q: sp.q, category: sp.category, city: sp.city, page }),
  ]);

  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <form
          method="get"
          className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-end"
        >
          <div className="flex-1">
            <label
              htmlFor="bq"
              className="mb-1 block text-sm font-medium text-foreground"
            >
              {t("search")}
            </label>
            <Input
              id="bq"
              name="q"
              defaultValue={sp.q ?? ""}
              placeholder={t("searchPlaceholder")}
            />
          </div>
          <div>
            <label
              htmlFor="bc"
              className="mb-1 block text-sm font-medium text-foreground"
            >
              {t("allCategories")}
            </label>
            <Select id="bc" name="category" defaultValue={sp.category ?? ""}>
              <option value="">{t("allCategories")}</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </Select>
          </div>
          <div>
            <label
              htmlFor="bcity"
              className="mb-1 block text-sm font-medium text-foreground"
            >
              {t("allCities")}
            </label>
            <Select id="bcity" name="city" defaultValue={sp.city ?? ""}>
              <option value="">{t("allCities")}</option>
              {cities.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </Select>
          </div>
          <Button type="submit">{t("search")}</Button>
        </form>
        {user && (
          <div className="flex gap-2">
            <Link
              href="/business/mine"
              className={buttonVariants({ variant: "outline", size: "sm" })}
            >
              {t("mine")}
            </Link>
            <Link
              href="/businesses/new"
              className={buttonVariants({ size: "sm" })}
            >
              {t("newBusiness")}
            </Link>
          </div>
        )}
      </div>

      {items.length === 0 ? (
        <p className="mt-10 text-center text-sm text-muted-foreground">
          {t("empty")}
        </p>
      ) : (
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((b) => (
            <BusinessCard key={b.id} business={b} />
          ))}
        </div>
      )}

      <Pagination
        page={page}
        total={total}
        pageSize={MARKET_PAGE_SIZE}
        basePath="/businesses"
        params={{ q: sp.q, category: sp.category, city: sp.city }}
      />
    </section>
  );
}

export default async function BusinessesPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const t = await getTranslations("businesses");
  return (
    <>
      <PageHero title={t("title")} subtitle={t("subtitle")} />
      <Suspense
        fallback={<div className="h-64 animate-pulse bg-accent/40" aria-hidden="true" />}
      >
        <BusinessesBody searchParams={searchParams} />
      </Suspense>
    </>
  );
}
