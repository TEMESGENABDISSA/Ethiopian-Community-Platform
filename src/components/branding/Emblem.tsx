/**
 * Premium emblem — original mark inspired by the *shape and visual character*
 * of an Ethiopian 25-cent coin, reinterpreted as a modern community-tech brand.
 *
 * Construction:
 *  - Double circular ring (coin-rim echo)
 *  - 8-point star polygon (unity / connection motif, original geometry)
 *  - Gold medallion center
 *  - Four subtle cultural-red rivet accents
 *
 * Not a reproduction of any coin, seal, or official emblem.
 */
export function Emblem({
  className,
  title = "Smunicent emblem",
  onDark = false,
}: {
  className?: string;
  title?: string;
  onDark?: boolean;
}) {
  return (
    <svg
      viewBox="0 0 48 48"
      className={className}
      role="img"
      aria-label={title}
      fill="none"
    >
      {/* coin-rim rings */}
      <circle
        cx="24"
        cy="24"
        r="22"
        className={onDark ? "stroke-gold" : "stroke-primary"}
        strokeWidth="2.5"
      />
      <circle
        cx="24"
        cy="24"
        r="19"
        className={onDark ? "stroke-gold" : "stroke-primary"}
        strokeWidth="1"
        opacity="0.4"
      />

      {/* 8-point star — alternating outer/inner vertices, tips at R=16 */}
      <polygon
        points="24,8 26.5,18 35.3,12.7 30,21.5 40,24 30,26.5 35.3,35.3 26.5,30 24,40 21.5,30 12.7,35.3 18,26.5 8,24 18,21.5 12.7,12.7 21.5,18"
        className={onDark ? "fill-gold" : "fill-primary"}
      />

      {/* medallion: knocks the star center back to surface color */}
      <circle
        cx="24"
        cy="24"
        r="7"
        className={onDark ? "fill-[#0b2417]" : "fill-card"}
      />
      {/* heritage gold core */}
      <circle cx="24" cy="24" r="3.4" className="fill-gold" />

      {/* subtle cultural-red rivets at diagonals */}
      <g className="fill-cultural-red">
        <circle cx="38.4" cy="38.4" r="1.4" />
        <circle cx="9.6" cy="38.4" r="1.4" />
        <circle cx="9.6" cy="9.6" r="1.4" />
        <circle cx="38.4" cy="9.6" r="1.4" />
      </g>
    </svg>
  );
}
