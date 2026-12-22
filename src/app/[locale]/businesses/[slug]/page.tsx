import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { Link } from "@/lib/i18n/navigation";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import { PromotionCard } from "@/components/features/promotions/PromotionCard";
import {
  getBusinessBySlug,
  getPromotions,
} from "@/lib/marketplace/queries";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("businesses");
  return { title: t("title") };
}

export default async function BusinessDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const t = await getTranslations("businesses");
  const business = await getBusinessBySlug(slug);
  if (!business || business.status !== "active") notFound();

  const { items: businessPromos } = await getPromotions({
    businessId: business.id,
  });

  return (
    <section className="mx-auto w-full max-w-4xl px-4 py-10 sm:px-6">
      <Link
        href="/businesses"
        className="text-sm text-primary hover:underline"
      >
        ← {t("backToBusinesses")}
      </Link>

      {business.coverUrl && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={business.coverUrl}
          alt={business.name}
          className="mt-4 h-56 w-full rounded-xl object-cover sm:h-72"
        />
      )}

      <div className="mt-6 flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-center gap-4">
          {business.logoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={business.logoUrl}
              alt={business.name}
              className="h-16 w-16 rounded-full object-cover"
            />
          ) : (
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-xl font-bold text-primary">
              {business.name.charAt(0).toUpperCase()}
            </span>
          )}
          <div>
            <h1 className="text-2xl font-bold text-foreground sm:text-3xl">
              {business.name}
            </h1>
            <p className="text-sm text-muted-foreground">
              {business.categoryName}
              {business.cityName ? ` · ${business.cityName}` : ""}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Badge
            variant={business.status === "active" ? "success" : "secondary"}
          >
            {t(`status.${business.status}`)}
          </Badge>
          {business.isOwner && (
            <Link
              href={`/businesses/${business.slug}/edit`}
              className={buttonVariants({ variant: "outline", size: "sm" })}
            >
              {t("editBusiness")}
            </Link>
          )}
        </div>
      </div>

      <Card className="mt-6 p-6">
        <div className="whitespace-pre-line text-sm leading-relaxed text-foreground">
          {business.description || "—"}
        </div>
        {(business.phone || business.website) && (
          <div className="mt-4 flex flex-wrap gap-3">
            {business.phone && (
              <a
                href={`tel:${business.phone}`}
                className={buttonVariants({ variant: "outline", size: "sm" })}
              >
                {t("call")} · {business.phone}
              </a>
            )}
            {business.website && (
              <a
                href={business.website}
                target="_blank"
                rel="noopener noreferrer"
                className={buttonVariants({ variant: "outline", size: "sm" })}
              >
                {t("visitWebsite")}
              </a>
            )}
          </div>
        )}
      </Card>

      <div className="mt-10">
        <h2 className="text-xl font-semibold text-foreground">
          {t("promotions")}
        </h2>
        {businessPromos.length === 0 ? (
          <p className="mt-4 text-sm text-muted-foreground">
            {t("noPromotions")}
          </p>
        ) : (
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {businessPromos.map((p) => (
              <PromotionCard key={p.id} promotion={p} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
