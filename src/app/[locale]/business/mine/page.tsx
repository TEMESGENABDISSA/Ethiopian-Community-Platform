import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Link } from "@/lib/i18n/navigation";
import { PageHero } from "@/components/features/PageHero";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import { requireUser } from "@/lib/auth";
import { getMyBusinesses } from "@/lib/marketplace/queries";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("businesses");
  return { title: t("mine") };
}

export default async function MyBusinessesPage() {
  const t = await getTranslations("businesses");
  const user = await requireUser("/business/mine");
  const businesses = await getMyBusinesses(user.id);

  return (
    <>
      <PageHero title={t("mine")} />
      <section className="mx-auto w-full max-w-4xl px-4 py-10 sm:px-6">
        <div className="mb-6 flex justify-end">
          <Link
            href="/businesses/new"
            className={buttonVariants({ size: "sm" })}
          >
            {t("newBusiness")}
          </Link>
        </div>
        {businesses.length === 0 ? (
          <p className="text-center text-sm text-muted-foreground">
            {t("empty")}
          </p>
        ) : (
          <ul className="space-y-3">
            {businesses.map((b) => (
              <li key={b.id}>
                <Card className="flex items-center justify-between p-4">
                  <div className="flex items-center gap-3">
                    <span className="font-medium text-foreground">
                      {b.name}
                    </span>
                    <Badge
                      variant={
                        b.status === "active" ? "success" : "secondary"
                      }
                    >
                      {t(`status.${b.status}`)}
                    </Badge>
                  </div>
                  <div className="flex gap-2">
                    {b.status === "active" && (
                      <Link
                        href={`/businesses/${b.slug}`}
                        className={buttonVariants({
                          variant: "outline",
                          size: "sm",
                        })}
                      >
                        {t("viewBusiness")}
                      </Link>
                    )}
                    <Link
                      href={`/businesses/${b.slug}/edit`}
                      className={buttonVariants({
                        variant: "outline",
                        size: "sm",
                      })}
                    >
                      {t("editBusiness")}
                    </Link>
                  </div>
                </Card>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
