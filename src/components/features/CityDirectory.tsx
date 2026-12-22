"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { CityCard } from "@/components/features/CityCard";
import {
  cities,
  regions,
  type CityStatus,
  type Region,
} from "@/lib/data/cities";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";

type Filter = Region | "All" | CityStatus;

const regionFilters: Filter[] = ["All", ...regions];
const statusFilters: Filter[] = ["active", "coming-soon"];

export function CityDirectory() {
  const t = useTranslations("cities");
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("All");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return cities.filter((city) => {
      const matchesQuery =
        !q ||
        city.name.toLowerCase().includes(q) ||
        city.country.toLowerCase().includes(q);
      const matchesFilter =
        filter === "All" ||
        city.region === filter ||
        city.status === filter;
      return matchesQuery && matchesFilter;
    });
  }, [query, filter]);

  const grouped = useMemo(() => {
    const map = new Map<Region, typeof filtered>();
    for (const city of filtered) {
      const list = map.get(city.region) ?? [];
      list.push(city);
      map.set(city.region, list);
    }
    return regions
      .filter((r) => map.has(r))
      .map((r) => ({ region: r, items: map.get(r)! }));
  }, [filtered]);

  const activeCount = cities.filter((c) => c.status === "active").length;
  const countryCount = new Set(
    cities.filter((c) => c.status === "active").map((c) => c.country),
  ).size;

  return (
    <div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("searchPlaceholder")}
            aria-label={t("searchLabel")}
            className="min-h-11 w-full rounded-xl border border-input bg-card pl-9 pr-4 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
        </div>
        <div
          className="flex flex-wrap gap-2"
          role="group"
          aria-label={t("filterLabel")}
        >
          {regionFilters.map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              className={cn(
                "min-h-9 rounded-full border px-3.5 text-sm font-medium transition-colors",
                filter === f
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-card text-muted-foreground hover:bg-accent hover:text-foreground",
              )}
            >
              {f === "All" ? t("all") : t(`regions.${f}`)}
            </button>
          ))}
          <span className="mx-1 hidden h-6 w-px self-center bg-border sm:block" />
          {statusFilters.map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              className={cn(
                "min-h-9 rounded-full border px-3.5 text-sm font-medium transition-colors",
                filter === f
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-card text-muted-foreground hover:bg-accent hover:text-foreground",
              )}
            >
              {f === "active" ? t("activeBadge") : t("comingSoonBadge")}
            </button>
          ))}
        </div>
      </div>

      {grouped.length === 0 ? (
        <p className="mt-10 text-center text-sm text-muted-foreground">
          {t("noResults")}
        </p>
      ) : (
        grouped.map(({ region, items }) => (
          <section key={region} className="mt-12">
            <h2 className="text-xl font-semibold text-foreground">
              {t(`regions.${region}`)}
            </h2>
            <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {items.map((city) => (
                <CityCard key={city.slug} city={city} />
              ))}
            </div>
          </section>
        ))
      )}

      <p className="mt-12 text-sm text-muted-foreground">
        {t("stats", { active: activeCount, countries: countryCount })}
      </p>
    </div>
  );
}
