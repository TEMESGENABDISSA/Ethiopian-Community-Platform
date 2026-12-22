import type { Metadata } from "next";
import Link from "next/link";
import { Phone, Mail, MapPin } from "lucide-react";
import { PageHero } from "@/components/features/PageHero";
import { ContactForm } from "@/components/features/ContactForm";
import { siteConfig } from "@/lib/data/site";

export const metadata: Metadata = { title: "Contact" };

const inquiryTypes = [
  "Partnerships — Work with Smunicent on community programs, services, and strategic opportunities.",
  "City Ambassadors — Help launch and support a Smunicent community in your city.",
  "Business & Support — Ask about business listings, platform support, or another Smunicent service.",
];

export default function ContactPage() {
  return (
    <>
      <PageHero
        title="Contact Smunicent"
        subtitle="Get in touch about partnerships, city communities, business listings, support, or general questions."
      />
      <section className="mx-auto grid w-full max-w-6xl gap-12 px-4 py-12 sm:px-6 lg:grid-cols-[1fr_1.2fr] lg:py-16">
        <div>
          <ul className="space-y-4">
            {inquiryTypes.map((text) => (
              <li
                key={text}
                className="rounded-2xl border border-border bg-card p-5 text-sm leading-6 text-muted-foreground shadow-sm"
              >
                {text}
              </li>
            ))}
          </ul>

          <h2 className="mt-10 text-lg font-semibold text-foreground">
            Contact Details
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
          <h2 className="text-lg font-semibold text-foreground">Contact form</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Send us a message and we&apos;ll direct it to the right person.
          </p>
          <div className="mt-5">
            <ContactForm />
          </div>
          <p className="mt-4 text-xs leading-5 text-muted-foreground">
            General support:{" "}
            <a href={`mailto:${siteConfig.emails.info}`} className="text-primary hover:underline">
              {siteConfig.emails.info}
            </a>
            . Privacy requests:{" "}
            <a href={`mailto:${siteConfig.emails.privacy}`} className="text-primary hover:underline">
              {siteConfig.emails.privacy}
            </a>
            . Safety reports:{" "}
            <a href={`mailto:${siteConfig.emails.safety}`} className="text-primary hover:underline">
              {siteConfig.emails.safety}
            </a>
            .
          </p>
          <p className="mt-2 text-xs text-muted-foreground">
            Looking to join a city?{" "}
            <Link href="/cities" className="text-primary hover:underline">
              Explore the city directory
            </Link>
            .
          </p>
        </div>
      </section>
    </>
  );
}
