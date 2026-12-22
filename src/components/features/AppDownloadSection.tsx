import { Apple, Play, Check } from "lucide-react";
import { siteConfig } from "@/lib/data/site";
import { EthiopianPattern } from "@/components/features/EthiopianPattern";
import { useTranslations } from "next-intl";

export function AppDownloadSection() {
  const t = useTranslations("home");
  const points = [t("appPoint1"), t("appPoint2"), t("appPoint3")];
  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0b2417] via-[#14532d] to-[#166534] px-6 py-14 text-center text-white shadow-raised sm:px-12">
        <EthiopianPattern className="text-gold" opacity={0.12} />
        <div className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-gold/15 blur-3xl" />
        <div className="relative">
          <p className="text-xs font-semibold uppercase tracking-widest text-gold">
            {t("appEyebrow")}
          </p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
            {t("appTitle")}
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-base leading-7 text-emerald-50/85">
            {t("appSubtitle")}
          </p>
          <ul className="mx-auto mt-8 flex max-w-xl flex-wrap items-center justify-center gap-x-8 gap-y-3 text-sm font-medium text-emerald-50/90">
            {points.map((point) => (
              <li key={point} className="inline-flex items-center gap-2">
                <Check className="h-4 w-4 text-gold" aria-hidden="true" />
                {point}
              </li>
            ))}
          </ul>
          <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <a
              href={siteConfig.appStoreUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-bold text-primary transition-all hover:-translate-y-0.5 hover:shadow-lg"
            >
              <Apple className="h-5 w-5" aria-hidden="true" />
              <span className="text-left leading-tight">
                {t("appStore")}
                <span className="block text-xs font-medium text-slate-500">
                  {t("appStoreNote")}
                </span>
              </span>
            </a>
            <a
              href={siteConfig.playStoreUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-bold text-primary transition-all hover:-translate-y-0.5 hover:shadow-lg"
            >
              <Play className="h-5 w-5" aria-hidden="true" />
              <span className="text-left leading-tight">
                {t("playStore")}
                <span className="block text-xs font-medium text-slate-500">
                  {t("playStoreNote")}
                </span>
              </span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
