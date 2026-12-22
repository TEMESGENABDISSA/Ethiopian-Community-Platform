import { Link } from "@/lib/i18n/navigation";
import {
  MessagesSquare,
  Briefcase,
  Home,
  CalendarDays,
  Star,
  Globe,
  ArrowRight,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { SectionHeading } from "@/components/features/SectionHeading";
import { cn } from "@/lib/utils";

const features = [
  { icon: MessagesSquare, key: "chat", tint: "bg-primary/10 text-primary" },
  { icon: Briefcase, key: "jobs", tint: "bg-gold/15 text-amber-700 dark:text-gold" },
  { icon: Home, key: "housing", tint: "bg-sky-500/10 text-sky-700 dark:text-sky-300" },
  { icon: CalendarDays, key: "events", tint: "bg-cultural-red/10 text-cultural-red" },
  { icon: Star, key: "recommendations", tint: "bg-violet-500/10 text-violet-700 dark:text-violet-300" },
  { icon: Globe, key: "culture", tint: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300" },
];

export function CommunitySection() {
  const t = useTranslations("home");
  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
      <SectionHeading
        eyebrow={t("featuresEyebrow")}
        title={t("featuresTitle")}
        subtitle={t("featuresSubtitle")}
      />
      <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {features.map((f, i) => (
          <div
            key={f.key}
            className="group relative overflow-hidden rounded-2xl border border-border bg-card p-6 shadow-card transition-all duration-300 hover:-translate-y-1 hover:border-primary/30 hover:shadow-raised"
          >
            <span className="pointer-events-none absolute -right-3 -top-5 text-7xl font-bold text-foreground/[0.04] transition-colors group-hover:text-primary/[0.07]">
              {String(i + 1).padStart(2, "0")}
            </span>
            <div
              className={cn(
                "inline-flex h-12 w-12 items-center justify-center rounded-xl transition-transform duration-300 group-hover:scale-110",
                f.tint,
              )}
            >
              <f.icon className="h-6 w-6" />
            </div>
            <h3 className="mt-4 text-lg font-semibold text-foreground">
              {t(`feature_${f.key}_title`)}
            </h3>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              {t(`feature_${f.key}_desc`)}
            </p>
          </div>
        ))}
      </div>
      <div className="mt-10 text-center">
        <Link
          href="/communities"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
        >
          {t("exploreCommunities")}
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </section>
  );
}

const pillars = ["connect", "belong", "opportunities", "grow"];

export function MissionSection() {
  const t = useTranslations("home");
  return (
    <section className="relative overflow-hidden border-y border-border/60 bg-gradient-to-b from-accent/50 to-accent/20">
      <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
        <SectionHeading
          eyebrow={t("missionEyebrow")}
          title={t("missionTitle")}
          subtitle={t("missionSubtitle")}
        />
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {pillars.map((p, i) => (
            <div
              key={p}
              className="group relative rounded-2xl border border-border bg-card p-6 shadow-card transition-all duration-300 hover:-translate-y-1 hover:border-gold/40 hover:shadow-raised"
            >
              <span className="text-3xl font-bold text-gold/60 transition-colors group-hover:text-gold">
                {String(i + 1).padStart(2, "0")}
              </span>
              <h3 className="mt-3 text-base font-semibold text-foreground">
                {t(`pillar_${p}`)}
              </h3>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                {t(`pillar_${p}_desc`)}
              </p>
            </div>
          ))}
        </div>
        <div className="mt-10 text-center">
          <Link
            href="/about"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
          >
            {t("aboutLink")}
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
