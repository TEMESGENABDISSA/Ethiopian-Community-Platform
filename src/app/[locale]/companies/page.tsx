import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Link } from "@/lib/i18n/navigation";
import { PageHero } from "@/components/features/PageHero";
import { Card } from "@/components/ui/card";
import { getCompanies } from "@/lib/jobs/queries";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("metadata");
  return { title: t("companies") };
}

export default async function CompaniesPage() {
  const t = await getTranslations("jobs");
  const companies = await getCompanies();

  return (
    <>
      <PageHero title={t("companiesTitle")} subtitle={t("companiesSubtitle")} />
      <section className="mx-auto grid w-full max-w-6xl gap-4 px-4 py-10 sm:grid-cols-2 sm:px-6 lg:grid-cols-3">
        {companies.length === 0 ? (
          <p className="col-span-full text-center text-sm text-muted-foreground">
            {t("empty")}
          </p>
        ) : (
          companies.map((c) => (
            <Link key={c.id} href={`/companies/${c.slug}`}>
              <Card className="h-full p-5 transition-shadow hover:shadow-raised">
                <div className="flex items-center gap-3">
                  {c.logoUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={c.logoUrl} alt="" className="h-10 w-10 rounded-lg object-cover" />
                  ) : (
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-sm font-bold text-primary">
                      {c.name.charAt(0)}
                    </div>
                  )}
                  <div>
                    <h3 className="font-semibold text-foreground">{c.name}</h3>
                    {c.website && (
                      <p className="text-xs text-muted-foreground">{c.website}</p>
                    )}
                  </div>
                </div>
                {c.description && (
                  <p className="mt-3 line-clamp-2 text-sm text-muted-foreground">
                    {c.description}
                  </p>
                )}
              </Card>
            </Link>
          ))
        )}
      </section>
    </>
  );
}
