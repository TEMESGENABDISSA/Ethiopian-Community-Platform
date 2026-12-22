"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/lib/i18n/navigation";
import { buttonVariants } from "@/components/ui/button";

export default function LocaleError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const t = useTranslations("errors");
  return (
    <div className="mx-auto flex w-full max-w-xl flex-col items-center px-4 py-24 text-center">
      <h1 className="text-2xl font-bold text-foreground">{t("genericTitle")}</h1>
      <p className="mt-3 text-sm text-muted-foreground">{t("genericBody")}</p>
      <div className="mt-6 flex gap-3">
        <button
          type="button"
          onClick={reset}
          className={buttonVariants()}
        >
          {t("tryAgain")}
        </button>
        <Link href="/" className={buttonVariants({ variant: "outline" })}>
          Smunicent
        </Link>
      </div>
    </div>
  );
}
