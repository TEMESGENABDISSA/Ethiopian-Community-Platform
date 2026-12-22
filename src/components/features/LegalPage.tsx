import type { ReactNode } from "react";
import { useLocale, useTranslations } from "next-intl";
import { PageHero } from "@/components/features/PageHero";
import { cn } from "@/lib/utils";

export function PolicySection({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="mt-10">
      <h2 className="text-xl font-semibold tracking-tight text-foreground">
        {title}
      </h2>
      <div className="policy-body mt-3 space-y-3 text-[15px] leading-7 text-muted-foreground">
        {children}
      </div>
    </section>
  );
}

export function BulletList({ items }: { items: ReactNode[] }) {
  return (
    <ul className="list-disc space-y-1.5 pl-5">
      {items.map((item, i) => (
        <li key={i}>{item}</li>
      ))}
    </ul>
  );
}

export function LegalPage({
  title,
  subtitle,
  lastUpdated,
  children,
}: {
  title: string;
  subtitle?: string;
  lastUpdated?: string;
  children: ReactNode;
}) {
  const t = useTranslations("legal");
  const locale = useLocale();
  return (
    <>
      <PageHero title={title} subtitle={subtitle} />
      <article
        className={cn(
          "mx-auto w-full max-w-3xl px-4 py-12 sm:px-6 sm:py-16",
          "[&_a]:font-medium [&_a]:text-primary [&_a]:underline-offset-2 hover:[&_a]:underline",
        )}
      >
        {lastUpdated && (
          <p className="mb-8 text-sm text-muted-foreground">
            {t("lastUpdated", { date: lastUpdated })}
          </p>
        )}
        {locale !== "en" && (
          <div className="mb-10 rounded-xl border border-border bg-accent/50 p-4 text-sm leading-6 text-muted-foreground">
            <p className="font-semibold text-foreground">
              {t("englishNoticeTitle")}
            </p>
            <p className="mt-1">{t("englishNoticeBody")}</p>
          </div>
        )}
        {children}
      </article>
    </>
  );
}
