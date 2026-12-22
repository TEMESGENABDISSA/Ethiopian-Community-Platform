import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { PageHero } from "@/components/features/PageHero";
import { PromotionCard } from "@/components/features/promotions/PromotionCard";
import { Pagination } from "@/components/features/community/Pagination";
import { buttonVariants } from "@/components/ui/button";
import {
  getPromotions,
  MARKET_PAGE_SIZE,
} from "@/lib/marketplace/queries";
import { getUser } from "@/lib/auth";
import { Link } from "@/lib/i18n/navigation";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("metadata");
  return { title: t("promotions") };
}

type SearchParams = Promise<{ mine?: string; page?: string }>;

async function PromotionsBody({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const t = await getTranslations("promotions");
  const sp = await searchParams;
  const page = Math.max(1, parseInt(sp.page ?? "1", 10) || 1);
  const user = await getUser();

  const { items, total } = await getPromotions({
    mine: user && sp.mine === "1" ? user.id : undefined,
    page,
  });

  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        {user ? (
          <div className="flex gap-2">
            <Link
              href={sp.mine === "1" ? "/promotions" : "/promotions?mine=1"}
              className={buttonVariants({ variant: "outline", size: "sm" })}
            >
              {t("mine")}
            </Link>
            <Link
              href="/promotions/new"
              className={buttonVariants({ size: "sm" })}
            >
              {t("newPromotion")}
            </Link>
          </div>
        ) : (
          <span />
        )}
      </div>

      {items.length === 0 ? (
        <p className="mt-10 text-center text-sm text-muted-foreground">
          {t("empty")}
        </p>
      ) : (
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((p) => (
            <PromotionCard key={p.id} promotion={p} />
          ))}
        </div>
      )}

      <Pagination
        page={page}
        total={total}
        pageSize={MARKET_PAGE_SIZE}
        basePath="/promotions"
        params={{ mine: sp.mine }}
      />
    </section>
  );
}

export default async function PromotionsPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const t = await getTranslations("promotions");
  return (
    <>
      <PageHero title={t("title")} subtitle={t("subtitle")} />
      <Suspense
        fallback={<div className="h-64 animate-pulse bg-accent/40" aria-hidden="true" />}
      >
        <PromotionsBody searchParams={searchParams} />
      </Suspense>
    </>
  );
}
