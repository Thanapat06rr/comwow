export default function Landscape() {
  return (
    <svg
      className="land"
      aria-hidden="true"
      viewBox="0 0 800 620"
      preserveAspectRatio="none"
    >
      <defs>
        <linearGradient id="sun" x2="0" y2="1">
          <stop stopColor="#ffffff" />
          <stop offset="1" stopColor="#c8f0ff" />
        </linearGradient>
      </defs>
      {[134, 174, 214].map((r) => (
        <circle
          key={r}
          cx="529"
          cy="266"
          r={r}
          fill="none"
          stroke="#ffffff"
          opacity=".22"
        />
      ))}
      <circle cx="529" cy="266" r="104" fill="url(#sun)" />
      {[
        "M0 250 Q130 150 335 300 T800 224",
        "M0 313 Q155 185 345 343 T800 250",
        "M0 417 C220 417 306 177 540 310 S700 390 800 346",
        "M0 460 C250 550 492 223 800 291",
        "M0 326 C239 310 350 610 800 391",
        "M0 580 C300 601 550 363 800 460",
      ].map((d, i) => (
        <g key={d}>
          <path
            d={d + " V650 H0Z"}
            fill={
              [
                "#b5e8ff",
                "#87d3ff",
                "#4bb2fc",
                "#2785ed",
                "#185cc9",
                "#0b3f9f",
              ][i]
            }
          />
          {Array.from({ length: 16 }, (_, j) => (
            <path
              key={j}
              d={d}
              transform={"translate(0 " + j * 9 + ")"}
              fill="none"
              stroke="#e4f8ff"
              opacity=".14"
            />
          ))}
        </g>
      ))}
    </svg>
  );
}
