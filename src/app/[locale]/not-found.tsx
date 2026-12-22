import { getTranslations } from "next-intl/server";
import { Link } from "@/lib/i18n/navigation";
import { buttonVariants } from "@/components/ui/button";

export default async function LocaleNotFound() {
  const t = await getTranslations("errors");
  return (
    <div className="mx-auto flex w-full max-w-xl flex-col items-center px-4 py-24 text-center">
      <p className="text-sm font-semibold uppercase tracking-widest text-primary">
        404
      </p>
      <h1 className="mt-2 text-2xl font-bold text-foreground">
        {t("notFoundTitle")}
      </h1>
      <p className="mt-3 text-sm text-muted-foreground">{t("notFoundBody")}</p>
      <Link href="/" className={`${buttonVariants()} mt-6`}>
        Smunicent
      </Link>
    </div>
  );
}
