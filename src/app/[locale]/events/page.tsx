import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { PageHero } from "@/components/features/PageHero";
import { EventCard } from "@/components/features/events/EventCard";
import { Pagination } from "@/components/features/community/Pagination";
import { Input, Select } from "@/components/ui/input";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  getEvents,
  getEventCategories,
  getCityOptions,
  MARKET_PAGE_SIZE,
} from "@/lib/marketplace/queries";
import { getUser } from "@/lib/auth";
import { Link } from "@/lib/i18n/navigation";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("metadata");
  return { title: t("events") };
}

type SearchParams = Promise<{
  q?: string;
  category?: string;
  city?: string;
  past?: string;
  mine?: string;
  page?: string;
}>;

async function EventsBody({ searchParams }: { searchParams: SearchParams }) {
  const t = await getTranslations("events");
  const sp = await searchParams;
  const page = Math.max(1, parseInt(sp.page ?? "1", 10) || 1);
  const user = await getUser();

  const [categories, cities, { items, total }] = await Promise.all([
    getEventCategories(),
    getCityOptions(),
    getEvents({
      q: sp.q,
      category: sp.category,
      city: sp.city,
      upcoming: sp.past !== "1",
      mine: user && sp.mine === "1" ? user.id : undefined,
      page,
    }),
  ]);

  const params: Record<string, string | undefined> = {
    q: sp.q,
    category: sp.category,
    city: sp.city,
    past: sp.past,
    mine: sp.mine,
  };

  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <form
          method="get"
          className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-end"
        >
          <div className="flex-1">
            <label
              htmlFor="eq"
              className="mb-1 block text-sm font-medium text-foreground"
            >
              {t("search")}
            </label>
            <Input
              id="eq"
              name="q"
              defaultValue={sp.q ?? ""}
              placeholder={t("searchPlaceholder")}
            />
          </div>
          <div>
            <label
              htmlFor="ec"
              className="mb-1 block text-sm font-medium text-foreground"
            >
              {t("category")}
            </label>
            <Select
              id="ec"
              name="category"
              defaultValue={sp.category ?? ""}
            >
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
              htmlFor="ecity"
              className="mb-1 block text-sm font-medium text-foreground"
            >
              {t("city")}
            </label>
            <Select id="ecity" name="city" defaultValue={sp.city ?? ""}>
              <option value="">{t("allCities")}</option>
              {cities.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </Select>
          </div>
          <input type="hidden" name="past" value={sp.past ?? ""} />
          <input type="hidden" name="mine" value={sp.mine ?? ""} />
          <Button type="submit">{t("search")}</Button>
        </form>
        {user && (
          <div className="flex gap-2">
            <Link
              href={sp.mine === "1" ? "/events" : "/events?mine=1"}
              className={buttonVariants({ variant: "outline", size: "sm" })}
            >
              {t("mine")}
            </Link>
            <Link
              href="/events/new"
              className={buttonVariants({ size: "sm" })}
            >
              {t("newEvent")}
            </Link>
          </div>
        )}
      </div>

      <div className="mt-4">
        <Link
          href={sp.past === "1" ? "/events" : "/events?past=1"}
          className="text-sm text-primary hover:underline"
        >
          {sp.past === "1" ? t("title") : t("past")}
        </Link>
      </div>

      {items.length === 0 ? (
        <p className="mt-10 text-center text-sm text-muted-foreground">
          {t("empty")}
        </p>
      ) : (
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((event) => (
            <EventCard key={event.id} event={event} />
          ))}
        </div>
      )}

      <Pagination
        page={page}
        total={total}
        pageSize={MARKET_PAGE_SIZE}
        basePath="/events"
        params={params}
      />
    </section>
  );
}

export default async function EventsPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const t = await getTranslations("events");
  return (
    <>
      <PageHero title={t("title")} subtitle={t("subtitle")} />
      <Suspense
        fallback={<div className="h-64 animate-pulse bg-accent/40" aria-hidden="true" />}
      >
        <EventsBody searchParams={searchParams} />
      </Suspense>
    </>
  );
}
