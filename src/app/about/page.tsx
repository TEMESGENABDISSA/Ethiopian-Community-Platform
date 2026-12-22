import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/features/PageHero";
import { SectionHeading } from "@/components/features/SectionHeading";
import { LeadershipSection } from "@/components/features/LeadershipCard";
import { Quote } from "lucide-react";

export const metadata: Metadata = { title: "About" };

const builtOn = [
  { title: "Connection", subtitle: "Local bonds" },
  { title: "Trust", subtitle: "Safe spaces" },
  { title: "Opportunity", subtitle: "Resources & growth" },
  { title: "Belonging", subtitle: "A place to belong" },
];

const steps = [
  {
    title: "1. Join your city",
    description:
      "Choose your city to discover the community. In the app, Personal accounts participate in their Primary City and can browse other active cities.",
  },
  {
    title: "2. Build connected community",
    description:
      "Each city community helps members share opportunities, ask questions, recommend services, discover events, and support one another.",
  },
  {
    title: "3. Connect through the app",
    description:
      "The app brings posts, comments, replies, reactions, General Chat, Announcements, profiles, City Members, and Alerts together. Business accounts have separate profiles for their local presence. Smunicent is available on the App Store and Google Play.",
  },
];

const trustCards = [
  {
    title: "Moderated spaces",
    description:
      "City communities are guided by shared rules, active moderation, and respectful participation.",
  },
  {
    title: "Privacy awareness",
    description:
      "Members are encouraged to protect personal information and respect boundaries.",
  },
  {
    title: "Helpful participation",
    description:
      "Communities are built for support, useful updates, and respectful connection.",
  },
];

export default function AboutPage() {
  return (
    <>
      <PageHero
        title="A digital homeland for connection, support, and growth."
        subtitle="Smunicent is built to help the Habesha community connect locally, find support, discover opportunities, and build trusted city-based communities."
      />

      <article className="mx-auto w-full max-w-3xl px-4 py-14 sm:px-6">
        <SectionHeading
          title="Small beginnings. Shared purpose."
          align="left"
        />
        <div className="mt-6 space-y-5 text-[15px] leading-7 text-muted-foreground">
          <p>
            The name Smunicent comes from the Amharic word for a quarter, the
            small 25-cent coin in Ethiopia. It represents humble beginnings and
            reminds us that something small can still carry meaning, value, and
            possibility.
          </p>
          <p>
            For the founder, that meaning began early. At just eight years old,
            his first business revenue was a single Smunicent coin. It was a
            small start, but it became a lasting lesson about hard work,
            patience, and the belief that growth often begins with one simple
            step.
          </p>
          <p>
            Years later, after arriving in the United States, he experienced
            how difficult it can be to find real opportunities without a
            trusted place to access reliable information. Support existed
            within the community, but it was often scattered across personal
            connections, social media, and small groups.
          </p>
          <p>
            Smunicent was created to close that gap. It carries the same belief
            as that first small coin: one connection, one shared opportunity,
            or one act of support can grow into something meaningful for the
            Habesha community, city by city.
          </p>
        </div>

        <blockquote className="mt-10 rounded-2xl border border-border bg-card p-8 text-center shadow-sm">
          <Quote className="mx-auto h-6 w-6 text-primary/60" aria-hidden="true" />
          <p className="mt-3 text-lg font-medium italic text-foreground">
            “Small acts of support can grow into meaningful change.”
          </p>
          <footer className="mt-3 text-sm text-muted-foreground">
            From one small beginning to a trusted digital home for connection,
            support, and opportunity.
          </footer>
        </blockquote>
      </article>

      <LeadershipSection />

      <section className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
        <SectionHeading
          title="Building a trusted digital space for the Habesha community."
          subtitle="Smunicent is being built to make connection, support, and opportunity more accessible across the diaspora."
        />
        <div className="mt-12 grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-border bg-card p-8 shadow-sm">
            <p className="text-sm font-semibold uppercase tracking-wider text-primary">
              Our Mission
            </p>
            <p className="mt-3 text-[15px] leading-7 text-muted-foreground">
              To create an accessible, collaborative digital space where Habesha
              community members can help one another, share resources, and
              build stronger local and global connections.
            </p>
          </div>
          <div className="rounded-2xl border border-border bg-card p-8 shadow-sm">
            <p className="text-sm font-semibold uppercase tracking-wider text-primary">
              Our Vision
            </p>
            <p className="mt-3 text-[15px] leading-7 text-muted-foreground">
              To become the leading global platform for the Habesha community
              to connect, solve challenges, support one another, and create
              opportunities for growth.
            </p>
          </div>
        </div>

        <h3 className="mt-14 text-center text-lg font-semibold text-foreground">
          Built on
        </h3>
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {builtOn.map((item) => (
            <div
              key={item.title}
              className="rounded-2xl border border-border bg-card p-6 text-center shadow-sm"
            >
              <h4 className="font-semibold text-foreground">{item.title}</h4>
              <p className="mt-1 text-sm text-muted-foreground">
                {item.subtitle}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="border-y border-border/60 bg-accent/40">
        <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
          <SectionHeading title="Starting city by city, growing into one digital home." />
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {steps.map((step) => (
              <div
                key={step.title}
                className="rounded-2xl border border-border bg-card p-6 shadow-sm"
              >
                <h3 className="font-semibold text-foreground">{step.title}</h3>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
          <div className="mt-10 text-center">
            <Link
              href="/cities"
              className="inline-flex min-h-11 items-center justify-center rounded-xl bg-[linear-gradient(135deg,#5EC8F8_0%,#2563EB_55%,#123FD8_100%)] px-6 text-sm font-bold text-white shadow-[0_10px_22px_rgba(37,99,235,0.25)] transition-transform hover:-translate-y-px"
            >
              Explore Cities
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
        <SectionHeading title="Built with trust in mind" />
        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {trustCards.map((card) => (
            <div
              key={card.title}
              className="rounded-2xl border border-border bg-card p-6 shadow-sm"
            >
              <h3 className="font-semibold text-foreground">{card.title}</h3>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                {card.description}
              </p>
            </div>
          ))}
        </div>
        <div className="mx-auto mt-10 max-w-2xl rounded-2xl border border-border bg-muted/50 p-6 text-sm leading-6 text-muted-foreground">
          <p>
            Smunicent communities are intended to be respectful, helpful spaces
            for connection and support. Each city community is guided by shared
            rules, admin review where available, and a commitment to reducing
            spam, scams, harassment, and harmful behavior.
          </p>
          <p className="mt-3">
            <strong className="text-foreground">Note:</strong> WhatsApp groups
            may display your phone number to other members, depending on your
            settings and how you participate. Please review your privacy
            preferences before joining.
          </p>
          <Link
            href="/community-guidelines"
            className="mt-3 inline-block font-semibold text-primary hover:underline"
          >
            Read Community Guidelines →
          </Link>
        </div>
      </section>
    </>
  );
}
