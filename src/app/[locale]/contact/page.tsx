import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { useTranslations } from "next-intl";
import { Link } from "@/lib/i18n/navigation";
import { Phone, Mail, MapPin } from "lucide-react";
import { PageHero } from "@/components/features/PageHero";
import { ContactForm } from "@/components/features/ContactForm";
import { siteConfig } from "@/lib/data/site";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("metadata");
  return { title: t("contact") };
}

const inquiryKeys = ["inquiry1", "inquiry2", "inquiry3"] as const;

export default function ContactPage() {
  const t = useTranslations("contact");
  return (
    <>
      <PageHero title={t("title")} subtitle={t("subtitle")} />
      <section className="mx-auto grid w-full max-w-6xl gap-12 px-4 py-12 sm:px-6 lg:grid-cols-[1fr_1.2fr] lg:py-16">
        <div>
          <ul className="space-y-4">
            {inquiryKeys.map((key) => (
              <li
                key={key}
                className="rounded-2xl border border-border bg-card p-5 text-sm leading-6 text-muted-foreground shadow-card"
              >
                {t(key)}
              </li>
            ))}
          </ul>

          <h2 className="mt-10 text-lg font-semibold text-foreground">
            {t("detailsTitle")}
          </h2>
          <ul className="mt-4 space-y-3 text-sm">
            <li>
              <a
                href={siteConfig.phoneHref}
                className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground"
              >
                <Phone className="h-4 w-4 text-primary" />
                {siteConfig.phone}
              </a>
            </li>
            {[siteConfig.emails.info, siteConfig.emails.privacy, siteConfig.emails.safety].map(
              (email) => (
                <li key={email}>
                  <a
                    href={`mailto:${email}`}
                    className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground"
                  >
                    <Mail className="h-4 w-4 text-primary" />
                    {email}
                  </a>
                </li>
              ),
            )}
            <li>
              <span className="inline-flex items-start gap-2 text-muted-foreground">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                <span>
                  {siteConfig.address.map((line) => (
                    <span key={line} className="block">
                      {line}
                    </span>
                  ))}
                </span>
              </span>
            </li>
          </ul>
        </div>

        <div>
          <h2 className="text-lg font-semibold text-foreground">{t("formTitle")}</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {t("formSubtitle")}
          </p>
          <div className="mt-5">
            <ContactForm />
          </div>
          <p className="mt-4 text-xs leading-5 text-muted-foreground">
            {t("generalSupport")}{" "}
            <a href={`mailto:${siteConfig.emails.info}`} className="text-primary hover:underline">
              {siteConfig.emails.info}
            </a>
            . {t("privacyRequests")}{" "}
            <a href={`mailto:${siteConfig.emails.privacy}`} className="text-primary hover:underline">
              {siteConfig.emails.privacy}
            </a>
            . {t("safetyReports")}{" "}
            <a href={`mailto:${siteConfig.emails.safety}`} className="text-primary hover:underline">
              {siteConfig.emails.safety}
            </a>
            .
          </p>
          <p className="mt-2 text-xs text-muted-foreground">
            {t("joinCity")}{" "}
            <Link href="/cities" className="text-primary hover:underline">
              {t("exploreDirectory")}
            </Link>
            .
          </p>
        </div>
      </section>
    </>
  );
}
