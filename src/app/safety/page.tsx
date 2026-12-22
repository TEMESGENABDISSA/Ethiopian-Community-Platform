import type { Metadata } from "next";
import Link from "next/link";
import { BulletList, LegalPage, PolicySection } from "@/components/features/LegalPage";
import { siteConfig } from "@/lib/data/site";

export const metadata: Metadata = { title: "Safety & Reporting" };

export default function SafetyPage() {
  return (
    <LegalPage
      title="Report concerns clearly and quickly."
      subtitle="Smunicent provides in-app reporting and blocking, email, contact forms, and community moderation paths for safety concerns."
      lastUpdated="July 19, 2026"
    >
      <PolicySection title="For immediate danger">
        <p>
          Smunicent is not an emergency service. WhatsApp groups, contact
          forms, and email inboxes are not monitored continuously. If you are
          facing immediate danger, contact local emergency services first.
        </p>
      </PolicySection>

      <PolicySection title="What may be reported">
        <BulletList
          items={[
            "Harassment, bullying, threats, hate speech, discrimination, or sexual harassment.",
            "Fraud, scams, spam, pyramid schemes, deceptive investments, malicious links, or impersonation.",
            "Doxxing, privacy violations, misuse of phone numbers, or sharing sensitive information without permission.",
            "Illegal goods or services, exploitation, trafficking, unsafe conduct, or other unlawful activity.",
            "Posts or other content that violate the Community Guidelines.",
          ]}
        />
      </PolicySection>

      <PolicySection title="Reporting channels">
        <p>
          In the app, use Report on a Personal user, Business profile, post or
          content menu, or supported chat message. Block can help limit
          unwanted interaction, but does not replace reporting a safety
          concern.
        </p>
        <p className="mt-3">
          For child-safety concerns, follow the{" "}
          <Link href="/child-safety">Child Safety Standards</Link>, including
          the instructions not to copy or send suspected CSAM.
        </p>
        <p className="mt-3">
          Email safety reports and appeals to{" "}
          <a href={`mailto:${siteConfig.emails.safety}`}>
            {siteConfig.emails.safety}
          </a>
          .
        </p>
        <p className="mt-3">
          Use the <Link href="/contact">Contact form</Link> for appropriate
          non-emergency matters, contact a designated Smunicent group
          administrator, or use WhatsApp&apos;s block and report tools.
        </p>
        <p className="mt-3">
          The public Contact form asks for your name and email. In-app reports
          are associated with the signed-in account.
        </p>
      </PolicySection>

      <PolicySection title="What to include">
        <BulletList
          items={[
            "Screenshots, dates, usernames, visible phone numbers, group name, relevant links, and a concise factual description.",
            "Avoid sending passwords, authentication codes, banking credentials, government identification, or highly sensitive medical or financial information unless clearly necessary.",
            "Do not download, copy, forward, or email suspected CSAM. Report its location and relevant non-graphic details instead; see the Child Safety Standards for reporting guidance.",
          ]}
        />
      </PolicySection>

      <PolicySection title="Review expectations">
        <p>
          Smunicent may review reports and take action under the Community
          Guidelines. Review times and outcomes depend on the circumstances;
          an immediate response, a fixed response time, or a particular
          enforcement outcome is not guaranteed. The Child Safety Standards
          describe the specific response and escalation process for CSAE and
          CSAM.
        </p>
        <p className="mt-3">
          Limited information may need to be shared for investigation, safety,
          legal compliance, or platform enforcement. Smunicent does not promise
          absolute confidentiality.
        </p>
      </PolicySection>

      <PolicySection title="Possible enforcement actions">
        <BulletList
          items={[
            "Reminder or warning.",
            "Content removal where possible.",
            "Account or participation restriction, or removal from official Smunicent groups.",
            "Permanent ban.",
            "Escalation to WhatsApp, emergency services, or law enforcement when reasonably necessary.",
          ]}
        />
        <p className="mt-3">
          Appeals may be sent to{" "}
          <a href={`mailto:${siteConfig.emails.safety}`}>
            {siteConfig.emails.safety}
          </a>
          . A different decision-maker should review an appeal when practicable.
        </p>
      </PolicySection>
    </LegalPage>
  );
}
