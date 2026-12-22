import { Link } from "@/lib/i18n/navigation";
import { ArrowRight } from "lucide-react";
import { useTranslations } from "next-intl";
import { SectionHeading } from "@/components/features/SectionHeading";
import { leaders } from "@/lib/data/leadership";
import { cn } from "@/lib/utils";

export function LeaderPortrait({
  initials,
  className,
}: {
  initials: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex items-center justify-center rounded-full bg-primary font-display text-xl font-bold text-primary-foreground",
        className,
      )}
      aria-hidden="true"
    >
      {initials}
    </div>
  );
}

export function LeadershipCard({
  leader,
}: {
  leader: (typeof leaders)[number];
}) {
  const t = useTranslations("leaders");
  const tHome = useTranslations("home");
  return (
    <Link
      href={`/leadership/${leader.slug}`}
      className="group flex flex-col items-center rounded-2xl border border-border bg-card p-8 text-center shadow-card transition-shadow hover:shadow-md"
    >
      <LeaderPortrait initials={leader.initials} className="h-24 w-24 text-2xl" />
      <h3 className="mt-5 text-lg font-semibold text-foreground">
        {leader.name}
      </h3>
      <p className="mt-1 text-sm font-medium text-primary">
        {t(`${leader.slug}.role`)}
      </p>
      <p className="mt-3 text-sm leading-6 text-muted-foreground">
        {t(`${leader.slug}.bio`)}
      </p>
      <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-primary group-hover:underline">
        {tHome("viewProfile")}
        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
      </span>
    </Link>
  );
}

export function LeadershipSection() {
  const t = useTranslations("home");
  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
      <SectionHeading
        title={t("leadershipTitle")}
        subtitle={t("leadershipSubtitle")}
      />
      <div className="mt-12 grid gap-6 md:grid-cols-3">
        {leaders.map((leader) => (
          <LeadershipCard key={leader.slug} leader={leader} />
        ))}
      </div>
    </section>
  );
}
