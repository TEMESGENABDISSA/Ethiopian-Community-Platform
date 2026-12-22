import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { useTranslations } from "next-intl";
import { BulletList, LegalPage, PolicySection } from "@/components/features/LegalPage";
import { siteConfig } from "@/lib/data/site";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("metadata");
  return { title: t("privacy") };
}

export default function PrivacyPage() {
  const t = useTranslations("legalPages.privacy");
  return (
    <LegalPage
      title={t("title")}
      subtitle={t("subtitle")}
    >
      <PolicySection title="Who we are">
        <BulletList
          items={[
            "Smunicent is operated by Smunicent LLC. The MVP is governed from Texas, United States.",
            "This policy explains how we handle information submitted through the Smunicent mobile app, website, city discovery tools, waitlists, contact forms, safety reports, and community features.",
          ]}
        />
      </PolicySection>

      <PolicySection title="Current MVP scope">
        <p>
          Smunicent currently provides website information, city discovery,
          search and filtering, optional browser-based location matching,
          external WhatsApp group access, city waitlists, contact forms,
          limited outbound-click records, mobile account access, city chats,
          posts, comments, replies, reactions, profile media, Personal and
          Business profiles, Business verification workflows, reporting,
          blocking, alerts, account deletion, and moderation tooling.
        </p>
        <p className="mt-3">
          Smunicent does not currently provide payments or paid subscriptions.
        </p>
      </PolicySection>

      <PolicySection title="Information we collect">
        <BulletList
          items={[
            "Waitlist submissions may include your name, email address, city, country, optional early-access preference, consent confirmations, and submission time.",
            "Contact submissions may include your name, email address, reason for contacting us, message, privacy acknowledgment, and submission time.",
            "Mobile account information may include your email address, authentication account ID, session state, account type, role/status flags, onboarding state, selected city, and community guideline acceptance time.",
            "Personal profiles may include display name, username, bio, optional private phone number, avatar image, cover image, verification status, city membership, and timestamps.",
            "Business profiles may include business name, username, logo, cover image, description, category, city, optional address, optional public phone number, optional public email address, optional website URL, verification status, and timestamps.",
            "Business verification may include a business license or government registration image, file metadata, request status, optional review notes, and administrator review metadata. Verification document images are private and are used for review, trust, safety, and fraud-prevention purposes.",
            "Community content may include posts, comments, replies, reactions, chat messages, message reactions, author identity, city or channel identifiers, timestamps, reports, blocks, moderation actions, and in-app alert records.",
            "Safety reports may include the information you choose to provide, such as screenshots, dates, usernames, visible phone numbers, group names, relevant links, and a concise factual description.",
            "When you continue to a WhatsApp group, the current code may log city name, city slug, source page, and click time to understand community demand.",
          ]}
        />
      </PolicySection>

      <PolicySection title="Location matching">
        <p>
          If you choose Use current location on the Cities page, your browser
          asks for permission and calculates the nearest supported city
          locally.
        </p>
        <p className="mt-3">
          Precise coordinates are processed in the browser only. They are not
          stored, are not sent to the server, and the matched city is not
          stored solely because you used location matching.
        </p>
      </PolicySection>

      <PolicySection title="How we use information">
        <p>
          We use submitted information to create and secure accounts, operate
          profiles, city memberships, posts, comments, chats, alerts, Business
          profiles, verification review, moderation, reporting, blocking,
          support, account deletion, city launches, website forms, outbound
          WhatsApp demand, aggregate website traffic, and relevant Smunicent
          updates where permitted.
        </p>
        <p className="mt-3">
          Optional product and early-access updates are sent only when you
          choose that optional preference. You may ask us to withdraw optional
          communications consent.
        </p>
        <p className="mt-3">
          We do not sell personal information, use advertising pixels, use
          retargeting, operate a CRM, or run newsletter automation during the
          MVP launch.
        </p>
      </PolicySection>

      <PolicySection title="Service providers and third parties">
        <p>
          We use Supabase for authentication, database records, storage,
          waitlist, contact, account-deletion request, and outbound-click
          records. We use Stream to provide in-app city chat. We use Vercel to
          host the website and backend API. We use Google Analytics to
          understand aggregate website traffic and basic website engagement.
          Authorized team members and service providers may access information
          only as needed to operate, support, protect, or improve Smunicent.
        </p>
        <p className="mt-3">
          Profile images and Business public profile information are intended
          to be visible in the app where shown. Business verification document
          images, Personal profile phone numbers, reports, blocks, moderation
          records, and account deletion requests are not intended to be public.
        </p>
        <p className="mt-3">
          WhatsApp and Meta operate WhatsApp separately from Smunicent.
          WhatsApp may display your phone number, profile name, profile image,
          messages, and activity depending on WhatsApp features and your
          settings.
        </p>
        <p className="mt-3">
          Following a WhatsApp join link does not give Smunicent access to
          ordinary WhatsApp message contents or your WhatsApp contacts.
        </p>
      </PolicySection>

      <PolicySection title="Analytics, cookies, and browser storage">
        <p>
          Smunicent uses Google Analytics through the Google tag to understand
          aggregate website traffic, page usage, and basic engagement.
        </p>
        <p className="mt-3">
          Google Analytics may use cookies or similar technologies to collect
          usage information. Smunicent does not use advertising pixels,
          retargeting, Meta Pixel, Facebook Pixel, PostHog, Plausible,
          localStorage, or sessionStorage during the MVP launch.
        </p>
      </PolicySection>

      <PolicySection title="Retention">
        <BulletList
          items={[
            "Waitlist records are kept until the selected city launches, you withdraw or request deletion, or after 24 months of inactivity.",
            "Contact messages are kept up to 24 months after resolution.",
            "WhatsApp outbound-click records are kept up to 12 months.",
            "Safety reports are kept up to 3 years, or longer when required for an active investigation, legal obligation, or continuing safety matter.",
            "When an in-app account deletion is completed, Smunicent deletes the Supabase authentication account, removes owned profile media and private Business verification document files, deletes Personal city memberships, post reactions, blocks, and notifications tied to the account, deletes Business profiles tied to the account, and scrubs or tombstones Personal profile information. Posts and comments are marked removed and their visible text is replaced so community threads can keep their structure. Smunicent also requests Stream chat user cleanup and message deletion markers while shared channels may remain for other participants.",
          ]}
        />
      </PolicySection>

      <PolicySection title="Your choices and requests">
        <BulletList
          items={[
            "You can choose not to submit a form, not to use location matching, or not to continue to WhatsApp.",
            "You may request access, correction, deletion, withdrawal from a waitlist, or withdrawal of optional communications consent by emailing privacy@smunicent.com. We may need to verify the request before acting on it.",
            "You may delete a Smunicent Personal or Business account from the mobile app when you can sign in, or request deletion from /delete-account without reinstalling the mobile app. Smunicent verifies account ownership before completing deletion.",
            "Community participation is limited to people who are at least 18. WhatsApp may have separate age and account requirements.",
          ]}
        />
      </PolicySection>

      <PolicySection title="Policy changes and contact">
        <p>
          This policy may be updated as Smunicent grows. If the product adds
          payments, push notifications, physical-location collection,
          advertising tools, additional analytics, new verification flows, new
          chat features, new media types, or new moderation tools, this page
          should be updated before those features launch.
        </p>
        <p className="mt-3">
          Privacy requests:{" "}
          <a href={`mailto:${siteConfig.emails.privacy}`}>
            {siteConfig.emails.privacy}
          </a>
          . General support:{" "}
          <a href={`mailto:${siteConfig.emails.info}`}>
            {siteConfig.emails.info}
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
