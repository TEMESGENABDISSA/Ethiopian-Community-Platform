import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Link } from "@/lib/i18n/navigation";
import { notFound } from "next/navigation";
import { PageHero } from "@/components/features/PageHero";
import { LeaderPortrait } from "@/components/features/LeadershipCard";
import { getLeaderBySlug, leaders } from "@/lib/data/leadership";
import { Quote } from "lucide-react";

export function generateStaticParams() {
  return leaders.map((l) => ({ slug: l.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const leader = getLeaderBySlug(slug);
  const t = await getTranslations("leaders");
  return {
    title: leader ? `${leader.name} — ${t(`${slug}.role`)}` : "Leadership",
  };
}

const bios: Record<string, string[]> = {
  "tamirat-zenebe": [
    "Tamirat L. Zenebe is the Founder and CEO of Smunicent LLC. With a background in Computer Science, Marketing Management, and more than 15 years of business leadership experience, he brings together technical knowledge, strategic vision, and a deep commitment to community impact.",
    "He founded Smunicent to empower the Habesha diaspora through a trusted platform where people can support one another, solve challenges, share opportunities, and grow together.",
    "Guided by the belief that strong communities are built through helping each other, Tamirat is focused on growing Smunicent as both a meaningful social-impact platform and a sustainable business.",
  ],
};

export default async function LeaderPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const leader = getLeaderBySlug(slug);
  if (!leader) notFound();

  const t = await getTranslations("leaders");
  const tl = await getTranslations("leadership");
  const paragraphs = bios[slug] ?? [t(`${slug}.bio`)];

  return (
    <>
      <PageHero
        title={leader.name}
        subtitle={t(`${slug}.role`)}
      />
      <article className="mx-auto w-full max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
        <div className="flex flex-col items-center text-center">
          <LeaderPortrait
            initials={leader.initials}
            className="h-28 w-28 text-3xl"
          />
          <h2 className="mt-5 text-2xl font-semibold text-foreground">
            {leader.name}
          </h2>
          <p className="mt-1 font-medium text-primary">{t(`${slug}.role`)}</p>
        </div>

        <section className="mt-10">
          <h3 className="text-xl font-semibold tracking-tight text-foreground">
            {tl("biography")}
          </h3>
          <div className="mt-3 space-y-4 text-[15px] leading-7 text-muted-foreground">
            {paragraphs.map((p, i) => (
              <p key={i}>
                {p.split(/(\*\*[^*]+\*\*)/g).map((part, j) =>
                  part.startsWith("**") && part.endsWith("**") ? (
                    <strong key={j} className="text-foreground">
                      {part.slice(2, -2)}
                    </strong>
                  ) : (
                    part
                  ),
                )}
              </p>
            ))}
          </div>
        </section>

        {leader.quote && (
          <blockquote className="mt-10 rounded-2xl border border-border bg-card p-8 text-center shadow-card">
            <Quote className="mx-auto h-6 w-6 text-primary/60" aria-hidden="true" />
            <p className="mt-3 text-lg font-medium italic text-foreground">
              “{t(`${slug}.quote`)}”
            </p>
            <footer className="mt-3 text-sm text-muted-foreground">
              {tl("personalQuote")}
            </footer>
          </blockquote>
        )}

        <div className="mt-10">
          <Link
            href="/about"
            className="text-sm font-semibold text-primary hover:underline"
          >
            ← {tl("backToAbout")}
          </Link>
        </div>
      </article>
    </>
  );
}
