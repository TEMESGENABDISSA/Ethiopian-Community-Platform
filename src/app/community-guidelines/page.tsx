import type { Metadata } from "next";
import Link from "next/link";
import { BulletList, LegalPage, PolicySection } from "@/components/features/LegalPage";
import { siteConfig } from "@/lib/data/site";

export const metadata: Metadata = { title: "Community Guidelines" };

export default function CommunityGuidelinesPage() {
  return (
    <LegalPage
      title="Community Guidelines"
      subtitle="Smunicent communities are intended to be respectful, helpful, privacy-aware spaces for local connection and support. These guidelines apply to website and mobile services, Personal and Business profiles, posts, comments, replies, city chats, and Smunicent-linked WhatsApp groups."
      lastUpdated="July 19, 2026"
    >
      <PolicySection title="Be respectful">
        <p>
          Treat members with dignity. Do not harass, threaten, intimidate,
          shame, bully, or target people because of identity, background,
          belief, nationality, gender, age, disability, or personal
          circumstance.
        </p>
      </PolicySection>

      <PolicySection title="No hate or abuse">
        <p>
          Hate speech, dehumanizing language, sexual harassment, exploitation,
          threats, encouragement of violence, doxxing, impersonation, fraud,
          scams, spam, pyramid schemes, deceptive investments, malware, and
          malicious links are not allowed.
        </p>
      </PolicySection>

      <PolicySection title="Protect privacy">
        <p>
          Do not share private phone numbers, addresses, documents, photos,
          screenshots, immigration details, financial details, or sensitive
          personal information without permission.
        </p>
      </PolicySection>

      <PolicySection title="Keep it local and useful">
        <p>
          City groups are for practical local connection, questions, referrals,
          housing leads, jobs, events, recommendations, and community support
          connected to that city.
        </p>
      </PolicySection>

      <PolicySection title="Verify before you trust">
        <p>
          Member information is unverified by default. Members should
          independently verify jobs, housing, services, events, payments, and
          business offers.
        </p>
      </PolicySection>

      <PolicySection title="Admins may act">
        <p>
          Minor first-time violations may receive reminders or warnings.
          Severe violations may lead to immediate removal without prior
          warning.
        </p>
      </PolicySection>

      <PolicySection title="Share opportunities responsibly">
        <BulletList
          items={[
            "Business promotions",
            "Advertising",
            "Self-promotion",
            "Job opportunities",
            "Housing opportunities",
          ]}
        />
        <p className="mt-3">
          Ordinary app posts do not require mandatory administrator
          pre-approval. Content must follow these guidelines and may be
          reviewed, restricted, or removed. Publication does not mean that
          Smunicent has reviewed, verified, endorsed, or guaranteed a post.
          External WhatsApp groups may have additional administrator rules.
        </p>
        <p className="mt-3">
          Members must disclose ownership, employment, payment, referral
          compensation, or another material financial interest connected to a
          promoted business, service, opportunity, or recommendation.
        </p>
      </PolicySection>

      <PolicySection title="WhatsApp privacy reminder">
        <p>
          WhatsApp is a third-party service. Your phone number, profile name,
          profile photo, messages, and activity may be visible to other group
          members depending on your settings and participation. Review your
          WhatsApp privacy settings before joining.
        </p>
        <p className="mt-3">
          Smunicent does not verify member identities by default and does not
          continuously monitor every message.
        </p>
      </PolicySection>

      <PolicySection title="Prohibited content and conduct">
        <BulletList
          items={[
            "Buying and selling",
            "Fundraising",
            "Direct requests for money",
            "Ride arrangements between members",
            "Political campaigning",
            "Partisan arguments",
            "Religious debates",
            "Proselytizing",
            "Harassment",
            "Bullying",
            "Threats",
            "Hate speech",
            "Discrimination",
            "Sexual harassment",
            "Doxxing",
            "Impersonation",
            "Fraud",
            "Scams",
            "Spam",
            "Pyramid schemes",
            "Deceptive investments",
            "Malware",
            "Malicious links",
            "Illegal goods or services",
            "Weapons or explosives",
            "Illegal drugs",
            "Stolen or counterfeit goods",
            "Fraudulent documents",
            "Exploitation or trafficking",
            "Pornographic or exploitative services",
            "Unlicensed regulated services",
            "Requests for passwords",
            "Requests for authentication codes",
            "Requests for banking credentials",
            "Unnecessary requests for identification documents",
          ]}
        />
      </PolicySection>

      <PolicySection title="Report, review, and appeal">
        <p>
          In the app, use Report on a Personal user, Business profile, post or
          content menu, or supported chat message. Use Block to limit unwanted
          interaction. Blocking does not replace reporting a safety concern.
        </p>
        <p className="mt-3">
          Send safety concerns and appeals to{" "}
          <a href={`mailto:${siteConfig.emails.safety}`}>
            {siteConfig.emails.safety}
          </a>
          , use the{" "}
          <Link href="/contact">Contact page</Link>, contact a designated
          group administrator, or use WhatsApp&apos;s block and report tools.
        </p>
      </PolicySection>

      <PolicySection title="Emergency reminder">
        <p>
          Smunicent is not an emergency service. Groups, forms, and inboxes are
          not monitored continuously. If you face immediate danger, contact
          local emergency services first.
        </p>
      </PolicySection>

      <div className="mt-12 rounded-2xl border border-border bg-accent/50 p-6 text-center">
        <p className="text-sm font-medium text-foreground">
          Explore your city community
        </p>
        <p className="mx-auto mt-1 max-w-md text-sm text-muted-foreground">
          Read the expectations and explore city communities. Optional
          WhatsApp groups on this website are separate from participation in
          the Smunicent app.
        </p>
        <Link
          href="/cities"
          className="mt-4 inline-flex min-h-10 items-center justify-center rounded-xl bg-primary px-5 text-sm font-bold text-primary-foreground transition-opacity hover:opacity-90"
        >
          Explore Cities
        </Link>
      </div>
    </LegalPage>
  );
}
