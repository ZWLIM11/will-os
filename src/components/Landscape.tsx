// Deterministic etched ridgelines. No tracking or downloaded artwork.
export function Landscape() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 850 260"
      preserveAspectRatio="xMaxYMid slice"
    >
      <defs>
        <linearGradient id="sky" x2="0" y2="1">
          <stop stopColor="#161920" />
          <stop offset="1" stopColor="#84878b" />
        </linearGradient>
        <linearGradient id="shade">
          <stop stopColor="#101216" />
          <stop offset=".74" stopColor="#101216" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect width="850" height="260" fill="url(#sky)" />
      {Array.from({ length: 90 }, (_, i) => (
        <circle
          key={i}
          cx={(i * 173) % 850}
          cy={(i * i * 17) % 160}
          r={(i % 3) * 0.32 + 0.25}
          fill="white"
          opacity=".6"
        />
      ))}
      <circle cx="646" cy="101" r="52" fill="#efede3" />
      {Array.from({ length: 7 }, (_, i) => {
        const c = 95 - i * 13;
        return (
          <path
            key={i}
            fill={"rgb(" + c + "," + (c + 3) + "," + (c + 7) + ")"}
            d={
              "M0 260 " +
              Array.from(
                { length: 851 },
                (_, x) =>
                  "L" +
                  x +
                  " " +
                  Math.round(
                    120 +
                      i * 19 +
                      30 * Math.sin(x / 77 + i * 2) +
                      13 * Math.cos(x / 29 - i) +
                      6 * Math.sin(x / 10 + i) +
                      3 * Math.cos(x / 3) +
                      Math.sin(x * 12.4) * 3,
                  ),
              ).join(" ") +
              " L850 260 Z"
            }
          />
        );
      })}
      <rect width="850" height="260" fill="url(#shade)" />
    </svg>
  );
}
