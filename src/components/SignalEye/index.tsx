import { useMemo, useState } from "react"
import examples from "./samples.json"

// The guide's 40 Mbps experiment, resampled every quarter nanosecond.
// The bundled examples use the same grid, in microvolts, one row per bit.
const ui = 25
const low = 0.8
const high = 2
const ticks = 4
const x = (ns: number) => 210 + 13 * ns
const y = (v: number) => 340 - 40 * v

function readCapture({
  timestampsSeconds: t,
  probes,
}: { timestampsSeconds: number[]; probes: { voltageLevels: number[] }[] }) {
  const v = probes[0].voltageLevels
  if (
    !Array.isArray(t) ||
    !Array.isArray(v) ||
    t.length !== v.length ||
    !v.every(Number.isFinite) ||
    !t.every((time, i) => Number.isFinite(time) && (!i || time > t[i - 1])) ||
    t[0] !== 0 ||
    Math.abs(t[t.length - 1] * 1e9 - 128 * ui) > 0.01
  )
    throw Error()
  let i = 1
  return Array.from({ length: 128 * ui * ticks }, (_, tick) => {
    const time = (tick / ticks) * 1e-9
    while (t[i] < time) i++
    const fraction = (time - t[i - 1]) / (t[i] - t[i - 1])
    return v[i - 1] + fraction * (v[i] - v[i - 1])
  })
}

function plot(values: number[]) {
  return Array.from({ length: 126 }, (_, i) => {
    const start = (i + 1) * ui * ticks
    const points = values
      .slice(start - 10 * ticks, start + 35 * ticks + 1)
      .map((v, j) => `${x(j / ticks - 10)},${y(v).toFixed(2)}`)
      .join(" ")
    return { start, points }
  })
}

export default function SignalEye({ spacing }: { spacing: 180 | 10 }) {
  const [example] = useState(() =>
    examples[spacing].flatMap((row) =>
      row.split(",").map((n) => Number(n) / 1e6),
    ),
  )
  const [local, setLocal] = useState<number[]>()
  const [error, setError] = useState(false)
  const [sample, setSample] = useState(15)
  const values = local ?? example
  const curves = useMemo(() => plot(values), [values])
  const bit = values[(13 * ui + sample) * ticks]
  const uncertain = curves.filter(({ start }) => {
    const v = values[start + sample * ticks]
    return v > low && v < high
  }).length
  return (
    <figure style={{ margin: "1rem 0", padding: "0.5rem" }}>
      <figcaption aria-live="polite">
        <strong>{local ? "Your capture" : `Example · ${spacing} mm`}</strong> ·{" "}
        {uncertain} of 126 uncertain at {sample} ns · RX at {325 + sample} ns
        reads {bit.toFixed(2)} V
      </figcaption>
      <svg
        viewBox="0 0 720 470"
        role="img"
        style={{ background: "white", width: "100%", display: "block" }}
        fontSize={22}
        fill="#183451"
      >
        <title>
          Eye diagram for {spacing} mm spacing. Red dot at {sample} ns,{" "}
          {bit.toFixed(2)} V.
        </title>
        <text x="80" y="28">
          RX voltage (V)
        </text>
        <text x="665" y="28" textAnchor="end" fill="#ae321c">
          Our bit · {bit.toFixed(2)} V
        </text>
        <rect
          x="80"
          y={y(high)}
          width={585}
          height={y(low) - y(high)}
          fill="#ffe59a"
        />
        {[-1, 0, low, high, 3.3, 5, 6.5].map((v) => (
          <g key={v}>
            <path d={`M80 ${y(v)}h585`} stroke="#ccd4de" />
            <text x="66" y={y(v) + 5} textAnchor="end">
              {v}
            </text>
          </g>
        ))}
        {[-10, -5, 0, 5, 10, 15, 20, 25, 30, 35].map((t) => (
          <g key={t}>
            <path
              d={`M${x(t)} 48v350`}
              stroke={t === 0 || t === ui ? "#75869b" : "#e5ebef"}
            />
            <text x={x(t)} y="422" textAnchor="middle">
              {t}
            </text>
          </g>
        ))}
        <g fill="none" stroke="#195c9b" strokeWidth="1.5" strokeOpacity=".18">
          {curves.map(({ start, points }) => (
            <polyline key={start} points={points} />
          ))}
        </g>
        <path
          d={`M${x(sample)} 48v350`}
          stroke="#183451"
          strokeDasharray="6 4"
          strokeWidth="2"
        />
        <circle
          cx={x(sample)}
          cy={y(bit)}
          r="6"
          fill="#be3623"
          stroke="white"
          strokeWidth="2"
        />
        <text x="372" y="458" textAnchor="middle">
          Time from the start of each bit (ns)
        </text>
      </svg>
      <label>
        Sample at {sample} ns{" "}
        <input
          style={{ width: "100%", display: "block" }}
          aria-label={`Sample time for ${spacing} mm spacing`}
          aria-valuetext={`${sample} nanoseconds`}
          type="range"
          min={0}
          max={24}
          value={sample}
          onChange={(e) => setSample(Number(e.target.value))}
        />
      </label>
      <div>
        <label>
          Use your capture.json{" "}
          <input
            style={{ maxWidth: "100%" }}
            type="file"
            accept=".json"
            onChange={async (e) => {
              const file = e.target.files?.[0]
              if (!file) return
              e.target.value = ""
              try {
                setLocal(readCapture(JSON.parse(await file.text())))
                setError(false)
              } catch {
                setLocal(undefined)
                setError(true)
              }
            }}
          />
        </label>
        {local && (
          <button
            className="button button--secondary button--sm"
            type="button"
            onClick={() => setLocal(undefined)}
          >
            Show example
          </button>
        )}
      </div>
      {error && (
        <p role="alert">
          Showing the example. Choose the completed 128-bit capture.json from
          this guide.
        </p>
      )}
    </figure>
  )
}
