import { Link } from "@/lib/i18n/navigation";
import { useLocale, useTranslations } from "next-intl";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import type { Promotion } from "@/lib/marketplace/queries";
import { formatEventDate } from "../events/EventCard";
import { PromotionReportButton } from "./PromotionReportButton";

export function PromotionCard({ promotion }: { promotion: Promotion }) {
  const t = useTranslations("promotions");
  const locale = useLocale();
  const ends = formatEventDate(promotion.endsAt, locale);

  return (
    <Card className="flex flex-col overflow-hidden p-0">
      {promotion.mediaUrl && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={promotion.mediaUrl}
          alt={promotion.title}
          className="h-44 w-full object-cover"
        />
      )}
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <Link
              href={`/businesses/${promotion.businessSlug}`}
              className="text-sm font-medium text-primary hover:underline"
            >
              {promotion.businessName}
            </Link>
            <p className="mt-1 text-base font-semibold text-foreground">
              {promotion.title}
            </p>
          </div>
          <div className="flex shrink-0 flex-col items-end gap-1">
            <Badge variant="gold">{t(`kind.${promotion.kind}`)}</Badge>
            {promotion.status !== "active" && (
              <Badge variant="secondary">{t(`status.${promotion.status}`)}</Badge>
            )}
          </div>
        </div>
        <p className="mt-2 line-clamp-3 text-sm text-muted-foreground">
          {promotion.body}
        </p>
        <div className="mt-auto flex items-center justify-between pt-4">
          <span className="text-xs text-muted-foreground">
            {ends ? t("form.expiresOn", { date: ends }) : ""}
          </span>
          <div className="flex items-center gap-2">
            {promotion.isOwner && (
              <Link
                href={`/promotions/${promotion.id}/edit`}
                className={buttonVariants({ variant: "outline", size: "sm" })}
              >
                {t("editPromotion")}
              </Link>
            )}
            {!promotion.isOwner && (
              <PromotionReportButton promotionId={promotion.id} />
            )}
            <Link
              href={`/businesses/${promotion.businessSlug}`}
              className={buttonVariants({ variant: "outline", size: "sm" })}
            >
              {t("viewBusiness")}
            </Link>
          </div>
        </div>
      </div>
    </Card>
  );
}
