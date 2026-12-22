"use client";

import { useMemo, useState } from "react";
import { Link } from "@/lib/i18n/navigation";
import { useTranslations } from "next-intl";
import { cities, type City } from "@/lib/data/cities";
import { cn } from "@/lib/utils";

interface CountryGroup {
  country: string;
  cities: City[];
}

export function WorldExplorer() {
  const t = useTranslations("cities");
  const [selected, setSelected] = useState<string | null>(null);

  const groups = useMemo<CountryGroup[]>(() => {
    const active = cities.filter((c) => c.status === "active");
    const map = new Map<string, City[]>();
    for (const city of active) {
      const list = map.get(city.country) ?? [];
      list.push(city);
      map.set(city.country, list);
    }
    return [...map.entries()]
      .map(([country, items]) => ({ country, cities: items }))
      .sort((a, b) => a.country.localeCompare(b.country));
  }, []);

  const current = groups.find((g) => g.country === selected) ?? groups[0];
  const activeCount = cities.filter((c) => c.status === "active").length;
  const countryCount = groups.length;

  return (
    <div className="mt-12">
      <h2 className="text-2xl font-semibold tracking-tight text-foreground">
        {t("worldTitle")}
      </h2>
      <p className="mt-2 text-sm text-muted-foreground">
        {t("worldSubtitle")}
      </p>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_1.4fr]">
        <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {groups.map((g) => (
            <li key={g.country}>
              <button
                type="button"
                onClick={() => setSelected(g.country)}
                onMouseEnter={() => setSelected(g.country)}
                className={cn(
                  "w-full rounded-xl border px-3 py-2.5 text-left text-sm font-medium transition-colors",
                  current?.country === g.country
                    ? "border-primary bg-primary/10 text-primary"
                    : "border-border bg-card text-muted-foreground hover:bg-accent hover:text-foreground",
                )}
              >
                {g.country}
                <span className="mt-0.5 block text-xs font-normal text-muted-foreground">
                  {g.cities.length} {g.cities.length === 1 ? t("communitySingular") : t("communityPlural")}
                </span>
              </button>
            </li>
          ))}
        </ul>

        <div className="rounded-2xl border border-border bg-card p-6 shadow-card">
          <h3 className="text-lg font-semibold text-foreground">
            {current?.country}
          </h3>
          <ul className="mt-4 flex flex-wrap gap-2">
            {current?.cities.map((city) => (
              <li
                key={city.slug}
                className="rounded-full bg-accent px-3.5 py-1.5 text-sm font-medium text-accent-foreground"
              >
                <Link href={`/cities`} className="hover:underline">
                  {city.name}
                </Link>
              </li>
            ))}
          </ul>
          <p className="mt-6 text-sm text-muted-foreground">
            {t("stats", { active: activeCount, countries: countryCount })}
          </p>
        </div>
      </div>
    </div>
  );
}
