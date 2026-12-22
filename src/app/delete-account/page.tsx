import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage, PolicySection } from "@/components/features/LegalPage";
import { BulletList } from "@/components/features/LegalPage";
import { DeleteAccountForm } from "@/components/features/DeleteAccountForm";
import { siteConfig } from "@/lib/data/site";

export const metadata: Metadata = { title: "Delete Account" };

export default function DeleteAccountPage() {
  return (
    <LegalPage title="Delete Your Smunicent Account">
      <p className="text-[15px] leading-7 text-muted-foreground">
        You can request deletion of your Smunicent Personal or Business account
        and associated personal data from this page, even if you no longer have
        access to the mobile app.
      </p>

      <PolicySection title="If you still have the app">
        <p>
          Use the in-app deletion flow from your Smunicent profile: Profile,
          Account or Settings, then Delete Account. The in-app flow is the
          fastest path when you can still sign in.
        </p>
      </PolicySection>

      <PolicySection title="If you cannot use the app">
        <p>
          Submit the request form on this page. You do not need to reinstall
          Smunicent. We will verify account ownership before completing
          deletion.
        </p>
      </PolicySection>

      <div className="mt-10">
        <h2 className="text-xl font-semibold tracking-tight text-foreground">
          Deletion request
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Submit this form if you cannot use the Smunicent app. We will verify
          account ownership before completing deletion.
        </p>
        <div className="mt-5">
          <DeleteAccountForm />
        </div>
        <p className="mt-4 text-sm text-muted-foreground">
          For another privacy request, email{" "}
          <a href={`mailto:${siteConfig.emails.privacy}`}>
            {siteConfig.emails.privacy}
          </a>{" "}
          or use the <Link href="/contact">Contact page</Link>.
        </p>
      </div>

      <PolicySection title="What happens when your account is deleted?">
        <BulletList
          items={[
            "Your Supabase authentication account is deleted after account ownership is verified and the deletion is completed.",
            "Profile information is scrubbed or tombstoned, including display identity, username, bio, phone number, profile images, cover images, primary city, onboarding state, and verification status.",
            "Personal city memberships, post reactions, blocks, and notifications tied to the account are removed.",
            "Business profiles and business verification document records tied to the account are removed, and owned profile or verification document files are removed from Smunicent storage.",
            "Posts and comments authored by the account are marked removed and their visible content is replaced with a deleted marker so community threads can keep their structure.",
            "Content reports connected to the account are scrubbed of the account reference and report snapshot where applicable.",
            "Smunicent also requests Stream chat user cleanup so the deleted user is no longer active in chat, while existing conversation channels are not destroyed for other participants.",
          ]}
        />
      </PolicySection>

      <PolicySection title="Important notes">
        <BulletList
          items={[
            "Do not submit passwords, 2FA codes, government IDs, business registration documents, or other sensitive files through this public form.",
            "Submitting this public form does not immediately delete an account. Smunicent verifies account ownership before destructive action is taken.",
            "The response to this form is intentionally generic and does not confirm whether the submitted email belongs to a Smunicent account.",
            "Moderator and administrator accounts require controlled administrative review and cannot bypass role protections through this public request form.",
            "After completed deletion, account deletion is permanent and cannot be undone.",
          ]}
        />
        <p className="mt-3">
          For more detail about privacy rights and retention, review the{" "}
          <Link href="/privacy">Privacy Policy</Link>.
        </p>
      </PolicySection>
    </LegalPage>
  );
}
