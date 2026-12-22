import Link from "next/link";
import {
  MessagesSquare,
  Briefcase,
  Home,
  CalendarDays,
  Star,
  Globe,
  ArrowRight,
} from "lucide-react";
import { SectionHeading } from "@/components/features/SectionHeading";

const features = [
  {
    icon: MessagesSquare,
    title: "Community Chat",
    description:
      "Ask questions, meet locals, share updates, and stay connected with people who understand your journey.",
  },
  {
    icon: Briefcase,
    title: "Jobs & Opportunities",
    description:
      "Share openings, referrals, internships, business opportunities, and career advice within your city.",
  },
  {
    icon: Home,
    title: "Housing & Relocation",
    description:
      "Share housing leads, neighborhood advice, and relocation questions with people in your city community.",
  },
  {
    icon: CalendarDays,
    title: "Local Events",
    description:
      "Discover meetups, cultural gatherings, networking events, and city-specific community activities.",
  },
  {
    icon: Star,
    title: "Recommendations",
    description:
      "Trade trusted recommendations for food, services, schools, businesses, professionals, and more.",
  },
  {
    icon: Globe,
    title: "Culture & Belonging",
    description:
      "Build relationships rooted in shared culture, identity, support, and the feeling of being connected.",
  },
];

export function CommunitySection() {
  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
      <SectionHeading
        title="What You'll Find Inside"
        subtitle="Every Smunicent city community is designed to help people connect locally in practical, trustworthy, and culturally familiar ways."
      />
      <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {features.map((f) => (
          <div
            key={f.title}
            className="rounded-2xl border border-border bg-card p-6 shadow-sm"
          >
            <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-accent text-primary">
              <f.icon className="h-5 w-5" />
            </div>
            <h3 className="mt-4 text-lg font-semibold text-foreground">
              {f.title}
            </h3>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              {f.description}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}

const pillars = [
  {
    title: "Connect locally",
    description:
      "Meet people in your city, ask questions, share updates, and build relationships within your city community.",
  },
  {
    title: "Belong anywhere",
    description:
      "Feel more at home through culturally familiar spaces built around shared identity, support, and community.",
  },
  {
    title: "Find opportunities",
    description:
      "Discover jobs, housing leads, events, recommendations, referrals, and local resources through trusted connections.",
  },
  {
    title: "Grow together",
    description:
      "Share posts, join city conversations, discover businesses, and support one another through Smunicent.",
  },
];

export function MissionSection() {
  return (
    <section className="border-y border-border/60 bg-accent/40">
      <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
        <SectionHeading
          title="Connect, belong, and grow together."
          subtitle="Many Habesha communities are spread across cities, countries, and platforms. Smunicent brings people closer through trusted city-based communities, helping members find connection, support, opportunities, and a stronger sense of belonging."
        />
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {pillars.map((p) => (
            <div
              key={p.title}
              className="rounded-2xl border border-border bg-card p-6 shadow-sm"
            >
              <h3 className="text-base font-semibold text-foreground">
                {p.title}
              </h3>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                {p.description}
              </p>
            </div>
          ))}
        </div>
        <div className="mt-10 text-center">
          <Link
            href="/about"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
          >
            About Smunicent
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
