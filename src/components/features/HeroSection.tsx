import { Link } from "@/lib/i18n/navigation";
import { ShieldCheck, ArrowRight, Compass, Users } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { CityArtwork } from "@/components/features/CityArtwork";
import { EthiopianPattern } from "@/components/features/EthiopianPattern";
import { cities } from "@/lib/data/cities";
import { useTranslations } from "next-intl";

function PhonePreview({ className }: { className?: string }) {
  return (
    <div
      className={`w-40 rounded-[1.75rem] border border-white/25 bg-white/95 p-3 shadow-[0_18px_40px_rgba(0,0,0,0.35)] backdrop-blur sm:w-48 ${className ?? ""}`}
    >
      <div className="space-y-2">
        <div className="flex items-center gap-1.5">
          <div className="h-2.5 w-2.5 rounded-full bg-primary" />
          <div className="h-2 w-2/3 rounded-full bg-slate-200" />
        </div>
        <div className="h-2 w-full rounded-full bg-slate-100" />
        <div className="h-2 w-5/6 rounded-full bg-slate-100" />
        <div className="flex items-center gap-2 pt-1">
          <div className="h-7 w-7 rounded-full bg-primary" />
          <div className="flex-1 space-y-1.5">
            <div className="h-2 w-3/4 rounded-full bg-slate-200" />
            <div className="h-1.5 w-1/2 rounded-full bg-slate-100" />
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="h-7 w-7 rounded-full bg-gold" />
          <div className="flex-1 space-y-1.5">
            <div className="h-2 w-2/3 rounded-full bg-slate-200" />
            <div className="h-1.5 w-2/5 rounded-full bg-slate-100" />
          </div>
        </div>
        <div className="flex gap-1.5 pt-1">
          <div className="h-6 flex-1 rounded-lg bg-primary/10" />
          <div className="h-6 flex-1 rounded-lg bg-gold/20" />
        </div>
      </div>
    </div>
  );
}

function FloatingChip({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div
      className={`absolute hidden items-center gap-2 rounded-2xl border border-white/15 bg-white/10 px-4 py-2.5 text-sm font-medium text-white shadow-lg backdrop-blur-md lg:flex ${className ?? ""}`}
    >
      {children}
    </div>
  );
}

function HeroVisual() {
  const t = useTranslations("home");
  return (
    <div
      className="relative mx-auto hidden min-h-[440px] w-full max-w-md items-center justify-center sm:flex lg:max-w-none"
      aria-hidden="true"
    >
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_25%,rgba(201,162,39,0.28),transparent_55%),radial-gradient(circle_at_75%_75%,rgba(74,222,128,0.14),transparent_60%)]" />
      <FloatingChip className="left-0 top-16 -rotate-3">
        <Users className="h-4 w-4 text-gold" />
        <span>{t("chipCommunity")}</span>
      </FloatingChip>
      <FloatingChip className="bottom-20 right-0 rotate-2">
        <Compass className="h-4 w-4 text-gold" />
        <span>{t("chipExplore")}</span>
      </FloatingChip>
      <div className="relative rotate-[-7deg] opacity-95">
        <PhonePreview />
      </div>
      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
        <CityArtwork
          name="Smunicent"
          className="h-44 w-44 rounded-[2rem] border-2 border-gold/50 shadow-[0_20px_50px_rgba(0,0,0,0.4)]"
        />
      </div>
      <div className="relative rotate-[7deg] opacity-95">
        <PhonePreview />
      </div>
    </div>
  );
}

export function HeroSection() {
  const t = useTranslations("home");
  const activeCities = cities.filter((c) => c.status === "active").length;
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-[#0b2417] via-[#12402a] to-[#166534] text-white">
      <EthiopianPattern className="text-gold" opacity={0.1} />
      <div className="absolute -left-24 top-0 h-72 w-72 rounded-full bg-gold/15 blur-3xl" />
      <div className="absolute -right-24 bottom-0 h-80 w-80 rounded-full bg-emerald-300/10 blur-3xl" />

      <div className="relative mx-auto grid w-full max-w-6xl items-center gap-12 px-4 pb-14 pt-16 sm:px-6 sm:pt-24 lg:grid-cols-[1.1fr_1fr] lg:pb-20 lg:pt-28">
        <div className="text-center lg:text-left">
          <p className="inline-flex items-center gap-2 rounded-full border border-gold/40 bg-white/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-gold backdrop-blur">
            <span className="h-1.5 w-1.5 rounded-full bg-gold" />
            {t("heroEyebrow")}
          </p>
          <h1 className="mt-6 text-balance text-4xl font-semibold leading-[1.05] tracking-tight sm:text-6xl">
            {t("heroTitle")}
          </h1>
          <p className="mx-auto mt-6 max-w-xl text-base leading-7 text-emerald-50/80 sm:text-lg sm:leading-8 lg:mx-0">
            {t("heroSubtitle")}
          </p>
          <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row lg:justify-start">
            <Link
              href="/cities"
              className={buttonVariants({
                variant: "gold",
                size: "lg",
                className: "group px-8",
              })}
            >
              {t("heroCta")}
              <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
            <Link
              href="/communities"
              className={buttonVariants({
                variant: "outline",
                size: "lg",
                className:
                  "border-white/30 bg-white/10 px-8 text-white backdrop-blur hover:bg-white/20",
              })}
            >
              {t("heroCtaSecondary")}
            </Link>
          </div>
          <dl className="mt-12 flex flex-wrap items-center justify-center gap-x-10 gap-y-4 lg:justify-start">
            {[
              [String(cities.length), t("statCities")],
              [String(activeCities), t("statActiveCities")],
              [t("statLanguagesValue"), t("statLanguages")],
            ].map(([value, label]) => (
              <div key={label} className="text-center lg:text-left">
                <dt className="order-2 mt-1 text-xs font-medium uppercase tracking-wider text-emerald-100/70">
                  {label}
                </dt>
                <dd className="text-2xl font-bold text-gold">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
        <HeroVisual />
      </div>

      <div className="relative border-t border-white/10 bg-black/15 backdrop-blur-sm">
        <div className="mx-auto flex w-full max-w-6xl items-center gap-4 px-4 py-5 sm:px-6">
          <div className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gold/20 text-gold">
            <ShieldCheck className="h-6 w-6" aria-hidden="true" />
          </div>
          <p className="text-left text-sm leading-6 text-emerald-50/85 sm:text-base">
            {t("heroBadge")}
          </p>
        </div>
      </div>
    </section>
  );
}
