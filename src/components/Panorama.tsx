// Generated once at build time. Repeatable ink, paper and moonlight across the public pages.
function seed(value: number) {
  return () => {
    value = (Math.imul(value, 1664525) + 1013904223) >>> 0;
    return value / 4294967296;
  };
}
function ridge(layer: number, x: number) {
  const s = x + layer * 49;
  const edge = Math.abs(x - 830) / 420;
  const shore =
    layer === 6 ? Math.max(0, 1 - Math.abs(x - 894) / 228) * 395 : 0;
  return Math.floor(
    219 +
      layer * 21 +
      shore -
      edge * (65 + layer * 10) +
      27 * Math.sin(s / 84 + layer * 6) +
      14 * Math.sin(s / 36 - layer * 4) +
      5 * Math.sin(s / 13 + layer) +
      3 * Math.sin(s / 6) +
      2 * Math.cos(s / 3 + layer),
  );
}
function mountains(layer: number, start = 0, end = 1280, base = 450) {
  const rand = seed(layer + 430);
  let path = "M" + start + " " + base;
  for (let x = start; x <= end; x += 2)
    path += "L" + x + " " + (ridge(layer, x) + Math.round(rand() * 5));
  return path + "L" + end + " " + base + "Z";
}
function pines(start: number, end: number, layer: number) {
  const rand = seed(layer * 33 + 5);
  let d = "";
  for (let x = start; x < end; x += 3 + Math.floor(rand() * 6)) {
    const y = ridge(layer, x) + 11;
    const h = (10 + rand() ** 3 * 35) * (0.32 + Math.abs(x - 825) / 350);
    const b = Math.round(h * 0.16);
    d +=
      "M" +
      x +
      " " +
      Math.floor(y - h) +
      "l" +
      b +
      " " +
      Math.round(h) +
      "h-" +
      2 * b +
      "Z";
    if (h > 32)
      for (let i = 3; i < 11; i++) {
        const w = Math.max(
          1,
          Math.round(((i * h) / 48) * (0.7 + 0.3 * rand())),
        );
        d +=
          "M" +
          x +
          " " +
          Math.round(y - h * (1.16 - i / 12)) +
          "l" +
          w +
          " " +
          Math.round(h * 0.22) +
          "l-" +
          w +
          " -2l-" +
          w +
          " 2Z";
      }
  }
  return d;
}
export function Panorama() {
  const random = seed(870);
  return (
    <svg
      className="panorama"
      viewBox="0 0 1280 450"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="sky" x2="0" y2="1">
          <stop stopColor="#101217" />
          <stop offset=".39" stopColor="#626771" />
          <stop offset=".71" stopColor="#cdc6b8" />
          <stop offset="1" stopColor="#262930" />
        </linearGradient>
        <radialGradient id="halo">
          <stop stopColor="#fff6df" stopOpacity=".34" />
          <stop offset="1" stopColor="#f7f4e9" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="lake" x2="0" y2="1">
          <stop stopColor="#b0afb0" />
          <stop offset="1" stopColor="#282d34" />
        </linearGradient>
        <linearGradient id="dusk">
          <stop stopColor="#111318" />
          <stop offset=".23" stopColor="#111318" stopOpacity=".96" />
          <stop offset=".61" stopColor="#111318" stopOpacity="0" />
        </linearGradient>
        <filter id="grain">
          <feTurbulence
            type="fractalNoise"
            baseFrequency=".67"
            numOctaves="3"
            stitchTiles="stitch"
          />
          <feColorMatrix type="saturate" values="0" />
        </filter>
      </defs>
      <path d="M0 0H1280V450H0Z" fill="url(#sky)" />
      <circle cx="882" cy="148" r="235" fill="url(#halo)" />
      {Array.from({ length: 110 }, (_, i) => (
        <circle
          key={i}
          cx={Math.round(random() * 1279)}
          cy={Math.round(random() * 184)}
          r={i % 11 === 0 ? 1.15 : 0.62}
          fill="#fff"
          opacity={i % 2 ? 0.45 : 0.8}
        />
      ))}
      <circle cx="882" cy="148" r="76" fill="#f5f1e6" />
      <path
        d="M753 107q5-1 8 4q3-6 10-7M778 122q4 0 6 3q3-5 8-5M734 136q3-1 6 2q3-4 7-4"
        stroke="#1b1b20"
        strokeWidth="1.8"
        fill="none"
      />
      {["#85878a", "#6a6f76", "#545960", "#40454c", "#2d323a"].map(
        (fill, i) => (
          <path key={i} fill={fill} d={mountains(i)} />
        ),
      )}
      <path d="M0 320H1280V450H0Z" fill="url(#lake)" />
      <path
        d={Array.from({ length: 340 }, () => {
          const y = random() * 122;
          const x = 885 + (random() - 0.5) * (108 + y * 2);
          return (
            "M" +
            Math.round(x) +
            " " +
            Math.round(y + 320) +
            "h" +
            Math.ceil(2 + random() * 28)
          );
        }).join("")}
        stroke="#fff7e4"
        opacity=".33"
      />
      <path
        d="M0 205L590 288 680 324 760 338 805 340 790 342 728 346 688 358 780 374 844 380 700 386 944 450H0Z M1280 165L1095 280 1025 304 1000 323 933 330 1020 336 1056 342 989 363 912 382 1121 419 974 450H1280Z"
        fill="#22262d"
      />
      <path
        d={
          mountains(6, 0, 734) +
          mountains(6, 1044, 1280) +
          pines(448, 734, 6) +
          pines(1044, 1280, 6)
        }
        fill="#101319"
      />
      <path
        d="M0 225L564 330 612 358 740 391 792 401 820 405 764 411 960 450H0ZM1280 197L1157 257 1095 338 1046 368 981 385 957 394 1034 398 880 450H1280Z"
        fill="#101319"
      />
      <path d="M0 0H1280V450H0Z" filter="url(#grain)" opacity=".12" />
      <path d="M0 0H1280V450H0Z" fill="url(#dusk)" />
    </svg>
  );
}
export function Etching({ kind }: { kind: string }) {
  const steps = Array.from({ length: 13 }, (_, i) => i);
  return (
    <svg
      className="etch"
      viewBox="0 0 180 150"
      fill="none"
      stroke="currentColor"
      strokeWidth="1"
      aria-hidden="true"
    >
      {kind === "cube" ? (
        <g transform="translate(88 70)">
          {steps.map((i) => (
            <path
              key={i}
              d="M-56 1L0 -30 56 1 0 32Z"
              transform={`translate(0 ${i * 5 - 30}) rotate(${(i - 6) * 1.7})`}
            />
          ))}
        </g>
      ) : kind === "dice" ? (
        <g transform="rotate(-12 93 76)" strokeWidth="1.6">
          <path d="M31 47Q30 40 37 38L85 17Q91 14 97 17L143 40Q150 43 150 50V101Q150 108 143 111L95 133Q88 136 82 133L37 109Q31 106 31 99Z M32 43L89 71 149 44M89 71V135" />
          <g fill="currentColor">
            {[54, 78, 100, 126].map((x, i) => (
              <ellipse
                key={x}
                cx={x}
                cy={i === 0 || i === 3 ? 43 : i === 1 ? 32 : 54}
                rx="6"
                ry="3.4"
              />
            ))}
            {[0, 1, 2].map((i) => (
              <ellipse
                key={i}
                cx={46 + i * 14}
                cy={67 + i * 19}
                rx="4.5"
                ry="6"
              />
            ))}
            <ellipse cx="119" cy="89" rx="6" ry="7" />
          </g>
        </g>
      ) : kind === "book" ? (
        <g strokeLinejoin="round">
          {steps.slice(0, 9).map((i) => (
            <path
              key={i}
              d={`M90 122 Q62 ${83 - i * 4} 18 ${104 - i * 7} L18 ${112 - i * 6} Q62 ${96 - i * 4} 90 124 Q118 ${96 - i * 4} 162 ${112 - i * 6} L162 ${104 - i * 7} Q118 ${83 - i * 4} 90 122`}
            />
          ))}
          <path
            d="M9 54V120 Q52 108 84 130 H96 Q128 108 171 120V54 M90 122V67"
            strokeWidth="2"
          />
        </g>
      ) : kind === "bowl" ? (
        <g>
          <ellipse cx="86" cy="67" rx="67" ry="20" strokeWidth="2" />
          <ellipse cx="86" cy="67" rx="60" ry="16" />
          {steps.map((i) => (
            <path
              key={i}
              d={`M${19 + i * 3.2} ${67 + i * 4.5} c0 ${27 - i * 1.4} ${134 - i * 6.4} ${27 - i * 1.4} ${134 - i * 6.4} 0`}
            />
          ))}
          <path
            d="M19 67Q31 126 86 128Q141 126 153 67M65 125V132Q86 139 107 132V125 M87 77L155 12 M96 79L170 22"
            strokeWidth="2.5"
          />
          <path
            d="M52 55C66 39 39 36 55 19M70 57C85 36 58 32 74 13M88 55C102 39 75 36 91 19"
            strokeWidth="1.6"
          />
        </g>
      ) : kind === "pad" ? (
        <g strokeWidth="2">
          {steps.slice(0, 4).map((i) => (
            <path
              key={i}
              transform={`translate(0 ${i * 3})`}
              d="M62 34Q44 25 31 49Q18 76 13 108Q10 139 38 121L63 96H117L142 121Q170 139 167 108Q162 76 149 49Q136 25 118 34Z"
            />
          ))}
          <path d="M45 49H54V59H64V68H54V78H45V68H35V59H45ZM79 58H87M93 58H101" />
          {[
            [120, 64],
            [130, 54],
            [140, 64],
            [130, 74],
            [76, 80],
            [104, 80],
          ].map(([x, y]) => (
            <circle key={x + "-" + y} cx={x} cy={y} r={y === 80 ? 9 : 3} />
          ))}
        </g>
      ) : kind === "arch" ? (
        <g>
          {steps.map((i) => (
            <path
              key={i}
              d={`M${25 + i * 4} 136V74a${65 - i * 4} ${65 - i * 4} 0 0 1 ${130 - i * 8} 0V136`}
            />
          ))}
          <path d="M77 114L25 136H155L103 114Z M66 119H114 M55 124H125M40 130H140" />
          <circle cx="90" cy="82" r="8" fill="currentColor" />
        </g>
      ) : kind === "land" ? (
        <g>
          <circle cx="109" cy="49" r="25" strokeWidth="1.3" />
          {steps.map((i) => (
            <path
              key={i}
              d={`M5 ${103 + i * 3}L48 ${46 + i * 6} 69 ${72 + i * 4} 96 ${87 + i * 3} 122 ${62 + i * 5} 137 ${76 + i * 4} 172 ${100 + i * 3}`}
            />
          ))}
        </g>
      ) : (
        <g transform="rotate(25 95 73)">
          {steps.map((i) => (
            <ellipse key={i} cx="94" cy="72" rx={i * 4.5} ry="54" />
          ))}
          <path d="M40 72H148M44 53H144M44 91H144M54 36H134M54 108H134" />
        </g>
      )}
    </svg>
  );
}
