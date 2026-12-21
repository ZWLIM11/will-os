import { memo } from "react";

// Static ridgelines shared across renders, even when the clock changes.
function ridge(heights: number[], phase: number) {
  const points = Array.from({ length: 361 }, (_, i) => {
    const x = i * 2;
    const j = Math.min(Math.floor(x / 40), heights.length - 2);
    const slope = heights[j] + (heights[j + 1] - heights[j]) * (x / 40 - j);
    const detail =
      Math.sin(i * 0.42 + phase) * 2 +
      Math.cos(i * 2.3 + phase) * 1.4 +
      Math.sin(i * 0.73) * 1.2;
    return x + " " + Math.round(slope + detail);
  });
  return "M" + points.join("L") + "V160H0Z";
}
const ranges = [
  ridge(
    [
      89, 70, 86, 62, 74, 39, 66, 55, 82, 97, 79, 68, 48, 67, 38, 65, 70, 86,
      54,
    ],
    0,
  ),
  ridge(
    [
      76, 80, 68, 98, 78, 81, 62, 84, 94, 108, 99, 87, 94, 68, 81, 75, 58, 95,
      67,
    ],
    3,
  ),
  ridge(
    [
      103, 97, 113, 81, 102, 85, 94, 110, 115, 124, 117, 105, 111, 84, 97, 93,
      112, 81, 89,
    ],
    5,
  ),
  ridge(
    [
      120, 105, 99, 118, 113, 127, 114, 119, 136, 145, 133, 131, 115, 120, 109,
      104, 96, 124, 104,
    ],
    1,
  ),
];

export const Horizon = memo(function Horizon() {
  return (
    <svg
      className="day-landscape"
      aria-hidden="true"
      viewBox="0 0 720 160"
      preserveAspectRatio="xMidYMax slice"
      fill="currentColor"
    >
      <circle cx="356" cy="67" r="57" opacity=".035" />
      <circle cx="356" cy="67" r="42" opacity=".07" />
      <circle cx="356" cy="67" r="32" opacity=".84" />
      <path
        d="M266 32q6 0 9 4q2-5 8-7m9 19q4 0 6 3q1-4 5-5m-50 3q4 0 6 3q2-4 5-5"
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        opacity=".8"
      />
      {ranges.map((d, i) => (
        <path key={i} d={d} className={"ridge-" + i} />
      ))}
    </svg>
  );
});
