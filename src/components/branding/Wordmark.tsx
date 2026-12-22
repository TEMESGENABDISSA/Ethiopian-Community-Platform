/**
 * Standalone wordmark — "SMUNI" in ink, "CENT" in heritage green.
 * The split quietly echoes the 25-cent coin concept.
 */
export function Wordmark({
  className,
  compact = false,
}: {
  className?: string;
  compact?: boolean;
}) {
  return (
    <span
      className={`font-sans font-bold uppercase ${
        compact ? "text-base tracking-[0.2em]" : "text-lg tracking-[0.18em]"
      } ${className ?? ""}`}
    >
      <span className="text-foreground">Smuni</span>
      <span className="text-primary">cent</span>
    </span>
  );
}
