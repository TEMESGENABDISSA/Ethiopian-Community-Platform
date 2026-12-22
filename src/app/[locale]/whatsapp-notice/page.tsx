import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { useTranslations } from "next-intl";
import { Link } from "@/lib/i18n/navigation";
import { LegalPage, PolicySection } from "@/components/features/LegalPage";
import { BulletList } from "@/components/features/LegalPage";
import { siteConfig } from "@/lib/data/site";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("metadata");
  return { title: t("whatsappNotice") };
}

export default function WhatsAppNoticePage() {
  const t = useTranslations("legalPages.whatsappNotice");
  return (
    <LegalPage
      title={t("title")}
      subtitle={t("subtitle")}
      lastUpdated="July 19, 2026"
    >
      <PolicySection title="Before you continue">
        <BulletList
          items={[
            "WhatsApp is operated by a third party and has its own terms, privacy practices, account requirements, and settings.",
            "Your phone number may be visible to other participants. Your display name, profile image, messages, and activity may also be visible depending on WhatsApp features and privacy settings.",
            "Group invitation links may be forwarded, and member identities are not verified by Smunicent.",
            "Smunicent does not continuously monitor every message and cannot control WhatsApp outages, account restrictions, policy changes, feature changes, or platform behavior.",
            "Following a join link does not give Smunicent access to ordinary WhatsApp message contents or your WhatsApp contacts.",
            "Smunicent may log limited outbound-link interaction information as described in the Privacy Policy.",
            "Review your WhatsApp privacy settings before joining. Community participation is limited to users who are at least 18.",
          ]}
        />
      </PolicySection>

      <PolicySection title="Related policies">
        <p>
          Please also review the{" "}
          <Link href="/privacy">Privacy Policy</Link>,{" "}
          <Link href="/community-guidelines">Community Guidelines</Link>,{" "}
          <Link href="/safety">Safety &amp; Reporting</Link>, and{" "}
          <Link href="/terms">Terms of Use</Link>.
        </p>
        <p className="mt-3">
          Safety concerns may be sent to{" "}
          <a href={`mailto:${siteConfig.emails.safety}`}>
            {siteConfig.emails.safety}
          </a>
          .
        </p>
      </PolicySection>
    </LegalPage>
  );
}
