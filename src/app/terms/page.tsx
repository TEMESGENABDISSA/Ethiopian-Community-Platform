import type { Metadata } from "next";
import Link from "next/link";
import { BulletList, LegalPage, PolicySection } from "@/components/features/LegalPage";
import { siteConfig } from "@/lib/data/site";

export const metadata: Metadata = { title: "Terms of Use" };

export default function TermsPage() {
  return (
    <LegalPage
      title="Clear expectations help communities grow well."
      subtitle="These terms outline expectations for Smunicent website and mobile services, community content, profiles, city chats, and optional external WhatsApp groups."
    >
      <PolicySection title="Agreement to Terms">
        <BulletList
          items={[
            "These Terms of Use apply to Smunicent website and mobile application services, including city discovery, Personal and Business profiles, user-generated content, posts and interactions, city chats, waitlist and contact forms, and official Smunicent WhatsApp group paths.",
            "Smunicent is operated by Smunicent LLC. These Terms are marked for qualified legal review before launch.",
          ]}
        />
      </PolicySection>

      <PolicySection title="Eligibility">
        <BulletList
          items={[
            "Community participation is limited to users who are at least 18 years old. You are responsible for using Smunicent lawfully where you live.",
            "WhatsApp may have separate age, account, device, and country requirements.",
          ]}
        />
      </PolicySection>

      <PolicySection title="Current services">
        <BulletList
          items={[
            "The public website provides information, city discovery, search and filtering, optional browser-based location matching, external WhatsApp group access, city waitlists, contact forms, and limited outbound-click records. City selection in the mobile app is manual.",
            "The Smunicent mobile app provides accounts, Personal and Business profiles, posts, comments, replies, reactions, city chats, Announcements, Alerts, reporting, blocking, account deletion, Business verification workflows, and moderation tools. These features are separate from the public website's city directory and forms.",
            "Smunicent is available on the App Store and Google Play. Smunicent does not currently provide payments or paid subscriptions. Future features and public releases are not guaranteed to be available at a particular time or in a particular city.",
          ]}
        />
      </PolicySection>

      <PolicySection title="Official groups and WhatsApp">
        <BulletList
          items={[
            "The website offers optional external WhatsApp group links for active cities, separate from native Smunicent accounts and city participation. Official groups are operated or recognized by Smunicent; this does not mean that members are identity verified.",
            "WhatsApp is a third-party service governed by its own terms, privacy practices, account requirements, and settings. Smunicent cannot control WhatsApp outages, account restrictions, policy changes, feature changes, or platform behavior.",
            "WhatsApp participation may reveal your phone number, profile name, profile photo, messages, and activity to other group members depending on your settings and participation.",
          ]}
        />
      </PolicySection>

      <PolicySection title="User responsibilities and prohibited conduct">
        <p>
          You are responsible for the information you submit, the posts you
          share, and your conduct in any external group or third-party service
          you choose to use.
        </p>
        <p className="mt-3">
          Do not submit false information, impersonate others, misuse forms,
          scrape the website, disrupt the service, harass others, threaten
          others, share hate speech, discriminate, dox people, exploit people,
          promote scams, spam, fraud, malware, illegal goods or services, or
          request passwords, authentication codes, banking credentials, or
          unnecessary identification documents.
        </p>
        <p className="mt-3">
          You must follow the{" "}
          <Link href="/community-guidelines">Community Guidelines</Link> and
          any reasonable directions from designated Smunicent group
          administrators.
        </p>
      </PolicySection>

      <PolicySection title="Content moderation">
        <p>
          Ordinary app posts do not require mandatory administrator
          pre-approval before publication. Smunicent may review, moderate,
          restrict, or remove content under the Community Guidelines.
          Publication does not mean that every post has been reviewed.
          External WhatsApp groups may have additional administrator rules;
          follow the rules shown for the group you use.
        </p>
        <p className="mt-3">
          Publication or moderation does not mean Smunicent verifies,
          endorses, recommends, or guarantees a post, business, job, housing
          opportunity, service, recommendation, or member claim.
        </p>
        <p className="mt-3">
          Members should disclose ownership, employment, payment, referral
          compensation, or other material financial interests connected to a
          promoted business, service, opportunity, or recommendation.
        </p>
      </PolicySection>

      <PolicySection title="Unverified member information">
        <p>
          Member identities, jobs, housing leads, businesses, services,
          recommendations, referrals, meetups, and other member-provided
          information are not verified by default.
        </p>
        <p className="mt-3">
          Smunicent does not provide legal, immigration, financial, medical,
          housing, employment, or professional advice through the MVP.
          Independently verify opportunities and use your own judgment before
          meeting, paying, sharing documents, or relying on advice.
        </p>
      </PolicySection>

      <PolicySection title="Safety and emergencies">
        <p>
          Smunicent is not an emergency service. WhatsApp groups, forms, and
          inboxes are not monitored continuously. If you face immediate danger,
          contact local emergency services first.
        </p>
        <p className="mt-3">
          Smunicent may decline, remove, report, suspend, restrict, or ban
          participation that conflicts with the purpose of the community or
          creates legal, safety, privacy, spam, scam, harassment, or abuse
          concerns.
        </p>
      </PolicySection>

      <PolicySection title="City availability">
        <BulletList
          items={[
            "Active cities have a currently available community path. Coming Soon cities collect interest and may not yet have a live WhatsApp group.",
            "Joining a waitlist does not guarantee that a city will launch, that it will launch by a particular date, or that future app features will be available in a specific city.",
            "Smunicent may change city availability, member-count labels, launch timing, links, or access paths as operations evolve.",
          ]}
        />
      </PolicySection>

      <PolicySection title="Intellectual property and feedback">
        <p>
          Smunicent names, logos, branding, website content, and product
          materials belong to Smunicent or its licensors and may not be used in
          a misleading way without permission.
        </p>
        <p className="mt-3">
          If you send feedback, suggestions, or ideas, Smunicent may use them
          to improve the product without obligation to compensate you.
        </p>
      </PolicySection>

      <PolicySection title="Disclaimers and liability">
        <p>
          The MVP is provided as available and may change, pause, or experience
          errors while the product develops. Smunicent does not guarantee
          safety, member conduct, accuracy of member posts, uninterrupted
          availability, or city launch timing.
        </p>
        <p className="mt-3">
          To the extent allowed by law, Smunicent is responsible only for
          losses directly caused by Smunicent&apos;s own proportionate fault,
          and not for third-party platform behavior or member actions outside
          Smunicent&apos;s control.
        </p>
      </PolicySection>

      <PolicySection title="Governing law, changes, and contact">
        <p>
          These Terms are governed by the laws of Texas, United States, without
          regard to conflict-of-law rules.
        </p>
        <p className="mt-3">
          Smunicent may update these Terms as the MVP changes. General support:{" "}
          <a href={`mailto:${siteConfig.emails.info}`}>
            {siteConfig.emails.info}
          </a>
          . Privacy requests:{" "}
          <a href={`mailto:${siteConfig.emails.privacy}`}>
            {siteConfig.emails.privacy}
          </a>
          . Safety reports and appeals:{" "}
          <a href={`mailto:${siteConfig.emails.safety}`}>
            {siteConfig.emails.safety}
          </a>
          . Last updated July 19, 2026.
        </p>
      </PolicySection>
    </LegalPage>
  );
}
