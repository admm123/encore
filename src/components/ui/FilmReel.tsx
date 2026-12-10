/** A film reel, the movies' counterpart of the Vinyl. Spins slowly when `spinning` is set. */
export function FilmReel({
  size,
  spinning,
}: {
  size: number;
  spinning?: boolean;
}) {
  // rounded: server and browser may differ in the last digits of sin/cos
  const at = (i: number, count: number, r: number) => {
    const a = (i / count) * 2 * Math.PI - Math.PI / 2;
    return {
      cx: (100 + r * Math.cos(a)).toFixed(2),
      cy: (100 + r * Math.sin(a)).toFixed(2),
    };
  };
  return (
    <svg
      aria-hidden
      viewBox="0 0 200 200"
      width={size}
      height={size}
      className={`rounded-full drop-shadow-[0_0_40px_rgba(0,0,0,0.7)] ${spinning ? "animate-[spin_14s_linear_infinite] motion-reduce:animate-none" : ""}`}
    >
      <defs>
        <linearGradient id="reel-metal" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#4a4a54" />
          <stop offset="0.5" stopColor="#1d1d24" />
          <stop offset="1" stopColor="#3a3a44" />
        </linearGradient>
        <linearGradient id="reel-hub" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fcd34d" />
          <stop offset="1" stopColor="#dc2626" />
        </linearGradient>
      </defs>
      <circle cx="100" cy="100" r="98" fill="url(#reel-metal)" />
      <circle
        cx="100"
        cy="100"
        r="93"
        fill="none"
        stroke="rgba(255,255,255,0.14)"
        strokeWidth="1.5"
      />
      {Array.from({ length: 5 }, (_, i) => (
        <circle
          key={i}
          {...at(i, 5, 57)}
          r="26"
          fill="#08080c"
          stroke="rgba(255,255,255,0.16)"
          strokeWidth="1.5"
        />
      ))}
      {Array.from({ length: 5 }, (_, i) => (
        <circle
          key={i}
          {...at(i + 0.5, 5, 78)}
          r="4"
          fill="rgba(255,255,255,0.22)"
        />
      ))}
      <circle cx="100" cy="100" r="20" fill="url(#reel-hub)" />
      <circle cx="100" cy="100" r="6" fill="#07070c" />
    </svg>
  );
}
