import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Link } from "@/lib/i18n/navigation";
import { useTranslations } from "next-intl";
import { LegalPage, PolicySection, BulletList } from "@/components/features/LegalPage";
import { DeleteAccountForm } from "@/components/features/DeleteAccountForm";
import { siteConfig } from "@/lib/data/site";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("metadata");
  return { title: t("deleteAccount") };
}

const whatHappensKeys = [
  "whatHappens_1",
  "whatHappens_2",
  "whatHappens_3",
  "whatHappens_4",
  "whatHappens_5",
  "whatHappens_6",
  "whatHappens_7",
] as const;

const notesKeys = [
  "notes_1",
  "notes_2",
  "notes_3",
  "notes_4",
  "notes_5",
] as const;

export default function DeleteAccountPage() {
  const t = useTranslations("deleteAccount");
  return (
    <LegalPage title={t("title")}>
      <p className="text-[15px] leading-7 text-muted-foreground">
        {t("intro")}
      </p>

      <PolicySection title={t("appSection")}>
        <p>{t("appSectionBody")}</p>
      </PolicySection>

      <PolicySection title={t("formSection")}>
        <p>{t("formSectionBody")}</p>
      </PolicySection>

      <div className="mt-10">
        <h2 className="text-xl font-semibold tracking-tight text-foreground">
          {t("formTitle")}
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">
          {t("formSubtitle")}
        </p>
        <div className="mt-5">
          <DeleteAccountForm />
        </div>
        <p className="mt-4 text-sm text-muted-foreground">
          {t.rich("privacyRequest", {
            email: siteConfig.emails.privacy,
            a: (chunks) => (
              <a
                href={`mailto:${siteConfig.emails.privacy}`}
                className="font-medium text-primary hover:underline"
              >
                {chunks}
              </a>
            ),
            contact: (chunks) => (
              <Link href="/contact" className="font-medium text-primary hover:underline">
                {chunks}
              </Link>
            ),
          })}
        </p>
      </div>

      <PolicySection title={t("whatHappens")}>
        <BulletList items={whatHappensKeys.map((k) => t(k))} />
      </PolicySection>

      <PolicySection title={t("importantNotes")}>
        <BulletList items={notesKeys.map((k) => t(k))} />
        <p className="mt-3">
          {t.rich("reviewPrivacy", {
            privacy: (chunks) => (
              <Link href="/privacy" className="font-medium text-primary hover:underline">
                {chunks}
              </Link>
            ),
          })}
        </p>
      </PolicySection>
    </LegalPage>
  );
}
