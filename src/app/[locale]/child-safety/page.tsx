import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { useTranslations } from "next-intl";
import { BulletList, LegalPage, PolicySection } from "@/components/features/LegalPage";
import { siteConfig } from "@/lib/data/site";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("metadata");
  return { title: t("childSafety") };
}

export default function ChildSafetyPage() {
  const t = useTranslations("legalPages.childSafety");
  return (
    <LegalPage
      title={t("title")}
      subtitle={t("subtitle")}
      lastUpdated="October 19, 2026"
    >
      <PolicySection title="Our commitment">
        <BulletList
          items={[
            "Smunicent, operated by Smunicent LLC, prohibits child sexual abuse and exploitation (CSAE) and child sexual abuse material (CSAM). These standards apply to Smunicent accounts, Personal and Business profiles, posts, comments, replies, city chats, and other content or conduct on our services.",
            "Smunicent community participation is limited to people aged 18 and over. This age requirement does not reduce our responsibility to address child-safety concerns or the application of these standards.",
          ]}
        />
      </PolicySection>

      <PolicySection title="Prohibited content and behavior">
        <BulletList
          items={[
            "Do not create, possess, upload, share, solicit, offer, promote, or distribute CSAM, including sexualized depictions of children, or use Smunicent to facilitate access to such material.",
            "Grooming, sextortion, sexual solicitation of children, trafficking or exploitation of children, and any other abusive behavior that facilitates child sexual abuse or exploitation are prohibited.",
            "Do not encourage, threaten, coerce, or assist anyone to sexually exploit a child, or use accounts, profiles, links, or community content to facilitate this conduct.",
          ]}
        />
      </PolicySection>

      <PolicySection title="How to report a concern">
        <BulletList
          items={[
            "Use the Report option available on a Personal user, Business profile, post or content menu, or supported chat message, then choose the reason that best matches your concern. You can send additional non-graphic context, such as a username, content reference, or date, to our child-safety contact below. Block controls can also help limit unwanted interaction; blocking does not replace reporting a child-safety concern.",
            "Do not download, copy, forward, or send suspected CSAM as an email attachment. Report the location of the material and relevant non-graphic details instead.",
            "If a child is in immediate danger, contact local emergency services. Smunicent is not an emergency service and cannot guarantee an immediate response.",
          ]}
        />
      </PolicySection>

      <PolicySection title="Review and enforcement">
        <p>
          Smunicent&apos;s response standard upon obtaining actual knowledge of
          CSAM or CSAE on its services is to take appropriate action under
          these standards and applicable law. This may include removing or
          restricting access to prohibited content, restricting or suspending
          accounts, and banning accounts involved in abuse or exploitation.
        </p>
        <p className="mt-3">
          Child-safety allegations are reviewed; submitting a report does not
          automatically mean the allegation is confirmed or that it is sent to
          an authority. Our response standard includes internal escalation of
          confirmed CSAM or CSAE and reporting to the National Center for
          Missing &amp; Exploited Children (NCMEC) or the relevant competent
          authority as required by applicable law. Relevant information may be
          preserved or disclosed when legally required.
        </p>
        <p className="mt-3">
          Child-safety reports and any necessary evidence are handled with
          restricted access for authorized review, enforcement, and legally
          required reporting. Smunicent does not publish report details or
          prohibited material as part of this process.
        </p>
      </PolicySection>

      <PolicySection title="Child-safety contact">
        <p>
          Report child-safety concerns to{" "}
          <a href={`mailto:${siteConfig.emails.safety}`}>
            {siteConfig.emails.safety}
          </a>
          . This inbox is monitored for safety reports, including child-safety
          concerns. Do not attach suspected CSAM. It is not an
          emergency-response service.
        </p>
      </PolicySection>

      <PolicySection title="Updates to these standards">
        <p>
          Smunicent may update these standards as its services and legal
          obligations evolve. The date at the top of this page identifies the
          latest published revision.
        </p>
      </PolicySection>
    </LegalPage>
  );
}
