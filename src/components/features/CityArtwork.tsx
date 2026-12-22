import { cn } from "@/lib/utils";

/**
 * Original placeholder artwork for a city card.
 * Generates a deterministic blue-family gradient per city name until
 * licensed city photography/illustrations are available.
 */
export function CityArtwork({
  name,
  className,
}: {
  name: string;
  className?: string;
}) {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = (hash * 31 + name.charCodeAt(i)) >>> 0;
  }
  const hue = 130 + (hash % 45); // green-gold heritage family
  const initial = name.charAt(0).toUpperCase();

  return (
    <div
      aria-hidden="true"
      className={cn(
        "relative flex items-center justify-center overflow-hidden",
        className,
      )}
      style={{
        background: `linear-gradient(135deg, hsl(${hue} 80% 88%), hsl(${hue + 20} 75% 70%))`,
      }}
    >
      <span
        className="font-display text-5xl opacity-30"
        style={{ color: `hsl(${hue + 30} 70% 35%)` }}
      >
        {initial}
      </span>
      <div
        className="absolute inset-0 opacity-40"
        style={{
          background:
            "radial-gradient(circle at 70% 20%, rgba(255,255,255,0.7), transparent 55%)",
        }}
      />
    </div>
  );
}
