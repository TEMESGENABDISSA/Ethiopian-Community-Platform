import { CityCard } from "@/components/features/CityCard";
import { cities, type City } from "@/lib/data/cities";

export function CityGrid({
  items = cities,
  className,
}: {
  items?: City[];
  className?: string;
}) {
  return (
    <div
      className={`grid gap-5 sm:grid-cols-2 lg:grid-cols-3 ${className ?? ""}`}
    >
      {items.map((city) => (
        <CityCard key={city.slug} city={city} />
      ))}
    </div>
  );
}
