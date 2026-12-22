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

const features = [
  { icon: MessagesSquare, key: "chat" },
  { icon: Briefcase, key: "jobs" },
  { icon: Home, key: "housing" },
  { icon: CalendarDays, key: "events" },
  { icon: Star, key: "recommendations" },
  { icon: Globe, key: "culture" },
];

export function CommunitySection() {
  const t = useTranslations("home");
  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
      <SectionHeading
        title={t("featuresTitle")}
        subtitle={t("featuresSubtitle")}
      />
      <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {features.map((f) => (
          <div
            key={f.key}
            className="rounded-2xl border border-border bg-card p-6 shadow-card"
          >
            <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-accent text-primary">
              <f.icon className="h-5 w-5" />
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
    </section>
  );
}

const pillars = ["connect", "belong", "opportunities", "grow"];

export function MissionSection() {
  const t = useTranslations("home");
  return (
    <section className="border-y border-border/60 bg-accent/40">
      <div className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
        <SectionHeading
          title={t("missionTitle")}
          subtitle={t("missionSubtitle")}
        />
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {pillars.map((p) => (
            <div
              key={p}
              className="rounded-2xl border border-border bg-card p-6 shadow-card"
            >
              <h3 className="text-base font-semibold text-foreground">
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
