import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { CityArtwork } from "@/components/features/CityArtwork";
import { joinHref, waitlistHref, type City } from "@/lib/data/cities";
import { cn } from "@/lib/utils";

export function CityCard({ city }: { city: City }) {
  const active = city.status === "active";
  const actionHref = active ? joinHref(city) : waitlistHref(city);

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition-shadow hover:shadow-md">
      <CityArtwork name={city.name} className="h-36 w-full" />
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="text-lg font-semibold text-foreground">
              {city.name}
            </h3>
            <p className="mt-0.5 text-sm text-muted-foreground">
              {city.country}
            </p>
          </div>
          <span
            className={cn(
              "shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold",
              active
                ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-400/15 dark:text-emerald-300"
                : "bg-muted text-muted-foreground",
            )}
          >
            {active ? "Active" : "Coming Soon"}
          </span>
        </div>
        <p className="mt-3 text-sm text-muted-foreground">
          {active && city.members
            ? `Approx. ${city.members}+ members`
            : "Coming soon"}
        </p>
        <div className="mt-4 pt-1">
          {active ? (
            <Link
              href={actionHref}
              className="inline-flex min-h-10 w-full items-center justify-center gap-1.5 rounded-xl bg-[linear-gradient(135deg,#5EC8F8_0%,#2563EB_55%,#123FD8_100%)] px-4 text-sm font-bold text-white shadow-[0_10px_22px_rgba(37,99,235,0.25)] transition-all duration-200 hover:-translate-y-px hover:shadow-[0_14px_30px_rgba(37,99,235,0.32)]"
            >
              Join
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
          ) : (
            <Link
              href={actionHref}
              className="inline-flex min-h-10 w-full items-center justify-center rounded-xl border border-input bg-background px-4 text-sm font-semibold text-foreground transition-colors hover:bg-accent"
            >
              Join Waitlist
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}
