import { cn } from "@/lib/utils";

/**
 * Subtle Ethiopian geometric-lattice motif used as decorative background.
 * Rendered as a tiled SVG pattern; purely ornamental (aria-hidden).
 */
export function EthiopianPattern({
  className,
  opacity = 0.08,
}: {
  className?: string;
  opacity?: number;
}) {
  return (
    <svg
      aria-hidden="true"
      className={cn("pointer-events-none absolute inset-0 h-full w-full", className)}
      style={{ opacity }}
      preserveAspectRatio="xMidYMid slice"
    >
      <defs>
        <pattern
          id="ethio-lattice"
          width="72"
          height="72"
          patternUnits="userSpaceOnUse"
        >
          <g fill="none" stroke="currentColor" strokeWidth="1">
            <path d="M36 6 L66 36 L36 66 L6 36 Z" />
            <path d="M36 18 L54 36 L36 54 L18 36 Z" opacity="0.6" />
            <path d="M36 30 L42 36 L36 42 L30 36 Z" opacity="0.8" />
            <path d="M0 0 L36 36 M72 0 L36 36 M0 72 L36 36 M72 72 L36 36" opacity="0.35" />
          </g>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#ethio-lattice)" />
    </svg>
  );
}
