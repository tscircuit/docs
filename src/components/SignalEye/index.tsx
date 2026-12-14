import { useMemo, useState } from "react"
import examples from "./samples.json"

// The guide's 40 Mbps experiment, resampled every quarter nanosecond.
// The bundled examples use the same grid, in microvolts, one row per bit.
const trackedSlot = 13
const ui = 25
const low = 0.8
const high = 2
const ticks = 4
const x = (ns: number) => 210 + 13 * ns
const y = (v: number) => 340 - 40 * v

// The guide's PRBS7 begins with seven ones. Generate one full period.
const sent = [1, 1, 1, 1, 1, 1, 1]
for (let i = 0; i < 120; i++) sent.push(sent[i] ^ sent[i + 1])

function readCapture(text: string) {
  const capture = JSON.parse(text)
  const t: number[] = capture?.timestampsSeconds
  const v: number[] = capture?.probes?.[0]?.voltageLevels
  if (!Array.isArray(t) || !Array.isArray(v))
    throw new Error(
      "Choose capture.json from the channel simulation folder. This file has no probe readings.",
    )
  if (
    t.length < 2 ||
    t.length !== v.length ||
    !v.every(Number.isFinite) ||
    !t.every((time, i) => Number.isFinite(time) && (!i || time > t[i - 1]))
  )
    throw new Error(
      "The voltage and time readings are incomplete or out of order. Rerun the simulation in a fresh folder.",
    )
  if (t[0] !== 0 || Math.abs(t[t.length - 1] * 1e9 - 128 * ui) > 0.01)
    throw new Error(
      "Expected a 3,200 ns recording. Check that you used 40 Mbps and 128 UI.",
    )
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

function exampleVoltages(spacing: 180 | 10) {
  return examples[spacing].flatMap((row) =>
    row.split(",").map((n) => Number(n) / 1e6),
  )
}

function SignalEye({ spacing, sample }: { spacing: 180 | 10; sample: number }) {
  const [example] = useState(() => exampleVoltages(spacing))
  const [local, setLocal] = useState<number[]>()
  const [error, setError] = useState<string>()
  const values = local ?? example
  const curves = useMemo(() => plot(values), [values])
  const bit = values[(trackedSlot * ui + sample) * ticks]
  let uncertain = 0
  let mismatches = 0
  for (const { start } of curves) {
    const voltage = values[start + sample * ticks]
    const expected = sent[start / (ui * ticks)]
    if (voltage > low && voltage < high) uncertain++
    else if (Number(voltage >= high) !== expected) mismatches++
  }
  return (
    <figure style={{ margin: 0, minWidth: 0, padding: "0.5rem" }}>
      <figcaption aria-live="polite">
        <strong>
          {spacing} mm · {local ? "Your capture" : "Example"}
        </strong>{" "}
        · {uncertain} of 126 uncertain at {sample} ns · {mismatches}{" "}
        {mismatches === 1 ? "mismatch" : "mismatches"}
        <br />
        TX sent 1 · RX at {trackedSlot * ui + sample} ns reads {bit.toFixed(2)}{" "}
        V ·{" "}
        <strong>
          {bit >= high ? "High (1)" : bit <= low ? "Low (0)" : "Uncertain"}
        </strong>
      </figcaption>
      <svg
        viewBox="0 0 748 470"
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
        <rect x="255" y="6" width="165" height="30" rx="5" fill="#ffe59a" />
        <text x="337" y="28" textAnchor="middle">
          Uncertain
        </text>
        <rect
          x="80"
          y={y(high)}
          width={585}
          height={y(low) - y(high)}
          fill="#ffe59a"
        />
        <text x="676" y={y(high) - 8}>
          High
        </text>
        <text x="676" y={y(low) + 22}>
          Low
        </text>
        {[-1, 0, low, high, 3.3, 5, 6.5].map((v) => (
          <g key={v}>
            <path
              d={`M80 ${y(v)}h585`}
              stroke={v === 3.3 ? "#627893" : "#ccd4de"}
              strokeDasharray={v === 3.3 ? "6 4" : undefined}
            />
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
          {curves
            .filter(({ start }) => start !== trackedSlot * ui * ticks)
            .map(({ start, points }) => (
              <polyline key={start} points={points} />
            ))}
        </g>
        <polyline
          points={curves[trackedSlot - 1].points}
          fill="none"
          stroke="#be3623"
          strokeWidth="3.5"
        />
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
      <div>
        <label>
          Use your {spacing} mm capture.json{" "}
          <input
            style={{ maxWidth: "100%" }}
            type="file"
            accept=".json"
            onChange={async (e) => {
              const file = e.target.files?.[0]
              if (!file) return
              e.target.value = ""
              try {
                setLocal(readCapture(await file.text()))
                setError(undefined)
              } catch (err) {
                setLocal(undefined)
                setError(
                  err instanceof SyntaxError
                    ? "Invalid JSON. Choose an unedited capture.json from a completed run."
                    : err instanceof Error
                      ? err.message
                      : "Couldn't read the file. Try selecting it again.",
                )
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
      {error && <p role="alert">Showing the example. {error}</p>}
    </figure>
  )
}

export default function CompareEyes() {
  const [sample, setSample] = useState(15)
  return (
    <div>
      <label>
        Sample both layouts at <strong>{sample} ns</strong>{" "}
        <input
          style={{ width: "100%", display: "block" }}
          aria-label="Sample time for both layouts"
          aria-valuetext={`${sample} nanoseconds`}
          type="range"
          min={0}
          max={24}
          value={sample}
          onChange={(e) => setSample(Number(e.target.value))}
        />
      </label>

      <div
        style={{
          display: "grid",
          gridTemplateColumns:
            "repeat(auto-fit, minmax(min(100%, 310px), 1fr))",
          gap: "0.75rem",
        }}
      >
        <SignalEye spacing={180} sample={sample} />
        <SignalEye spacing={10} sample={sample} />
      </div>
    </div>
  )
}

export function OneBit() {
  const start = trackedSlot * ui * ticks
  const values = exampleVoltages(180).slice(start, start + ui * ticks + 1)
  const timeX = (ns: number) => 64 + 24 * ns
  const points = values
    .map((v, i) => `${timeX(i / ticks)},${y(v).toFixed(2)}`)
    .join(" ")
  return (
    <svg
      viewBox="0 0 748 425"
      role="img"
      style={{ background: "white", width: "100%", display: "block" }}
      fontSize={21}
      fill="#183451"
    >
      <title>
        One bit at RX on the 180 mm layout. The voltage rises past 6 V and rings
        back to {values[15 * ticks].toFixed(2)} V at 15 ns.
      </title>
      <rect
        x="64"
        y={y(high)}
        width="600"
        height={y(low) - y(high)}
        fill="#ffe59a"
      />
      <text x="64" y="29">
        RX voltage (V)
      </text>
      <text x="676" y={y(high) - 8}>
        High
      </text>
      <text x="676" y={y(low) + 22}>
        Low
      </text>
      {[0, low, high, 3.3, 5, 6].map((v) => (
        <g key={v}>
          <path
            d={`M64 ${y(v)}h600`}
            stroke={v === 3.3 ? "#627893" : "#cad5e0"}
            strokeDasharray={v === 3.3 ? "6 4" : undefined}
          />
          <text x="58" y={y(v) + 6} textAnchor="end">
            {v === 3.3 ? "3.3 V" : v}
          </text>
        </g>
      ))}
      {[0, 5, 10, 15, 20, 25].map((ns) => (
        <g key={ns}>
          <path
            d={`M${timeX(ns)} 48V349`}
            stroke={ns === 15 ? "#183451" : "#e1e8ed"}
            strokeDasharray={ns === 15 ? "5 4" : undefined}
          />
          <text x={timeX(ns)} y="375" textAnchor="middle">
            {ns}
          </text>
        </g>
      ))}
      <polyline
        points={points}
        fill="none"
        stroke="#be3623"
        strokeWidth="4"
        strokeLinejoin="round"
      />
      <circle
        cx={timeX(15)}
        cy={y(values[15 * ticks])}
        r="7"
        fill="#be3623"
        stroke="white"
        strokeWidth="2"
      />
      <rect x="517" y="6" width="147" height="32" rx="5" fill="#ffe59a" />
      <text x="590" y="29" textAnchor="middle">
        Uncertain
      </text>
      <text x="230" y="68" fill="#ae321c">
        Overshoot
      </text>
      <text x="450" y="294" fontWeight="bold">
        {values[15 * ticks].toFixed(2)} V at 15 ns
      </text>
      <text x="364" y="410" textAnchor="middle">
        Time since this bit began (ns)
      </text>
    </svg>
  )
}
