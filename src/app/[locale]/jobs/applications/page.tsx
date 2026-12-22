import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Link } from "@/lib/i18n/navigation";
import { PageHero } from "@/components/features/PageHero";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { WithdrawButton } from "@/components/features/jobs/WithdrawButton";
import { getMyApplications } from "@/lib/jobs/queries";
import { requireUser } from "@/lib/auth";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("metadata");
  return { title: t("applications") };
}

export default async function MyApplicationsPage() {
  const user = await requireUser("/jobs/applications");
  void user;
  const t = await getTranslations("jobs");
  const apps = await getMyApplications();

  return (
    <>
      <PageHero title={t("myApplicationsTitle")} subtitle="" />
      <section className="mx-auto w-full max-w-4xl px-4 py-10 sm:px-6">
        {apps.length === 0 ? (
          <p className="text-center text-sm text-muted-foreground">{t("applicationsEmpty")}</p>
        ) : (
          <ul className="space-y-4">
            {apps.map((a) => (
              <li key={a.id}>
                <Card className="p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <Link
                        href={`/jobs/${a.jobId}`}
                        className="font-semibold text-foreground hover:text-primary"
                      >
                        {a.jobTitle}
                      </Link>
                      <p className="text-sm text-muted-foreground">
                        {a.companyName} · {new Date(a.createdAt).toLocaleDateString()}
                      </p>
                      {a.coverNote && (
                        <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">
                          {a.coverNote}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge
                        variant={
                          a.status === "hired"
                            ? "success"
                            : a.status === "rejected" || a.status === "withdrawn"
                              ? "outline"
                              : "default"
                        }
                      >
                        {t(`appStatus.${a.status}`)}
                      </Badge>
                      {["submitted", "reviewing", "shortlisted"].includes(a.status) && (
                        <WithdrawButton applicationId={a.id} />
                      )}
                    </div>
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
