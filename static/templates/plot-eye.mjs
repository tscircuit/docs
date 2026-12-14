// Plot the 40 Mbps, 128-bit experiment in the Signal Integrity Simulation guide.
// Run with Bun from the project folder, e.g. bun plot-eye.mjs first-run 15
const [, , folder, offset = "15"] = Bun.argv
const sample = Number(offset)
if (!folder || !(sample >= 0 && sample < 25))
  throw new Error(
    "Use bun plot-eye.mjs <results folder> <time in ns from 0 to under 25>",
  )

const capture = Bun.file(
  `${folder}/channelSimulations/simulation_pcb_transient_channel_simulation_0/capture.json`,
)
if (!(await capture.exists()))
  throw new Error("Check the results folder. Could not find capture.json.")
const { timestampsSeconds: times, probes } = await capture.json()
const volts = probes[0].voltageLevels

// Find the two readings bracketing our time, then follow the line between them.
function voltageAt(ns) {
  const time = ns * 1e-9
  let low = 0
  let high = times.length - 1
  if (time < times[low] || time > times[high])
    throw new Error("Incomplete capture. Check the simulation finished.")
  while (high - low > 1) {
    const mid = Math.floor((low + high) / 2)
    if (times[mid] < time) low = mid
    else high = mid
  }
  const fraction = (time - times[low]) / (times[high] - times[low])
  return volts[low] + fraction * (volts[high] - volts[low])
}

// Put each bit on the same axes, with a little of its neighbors on either side.
const x = (ns) => 220 + 14 * ns
const y = (voltage) => 350 - 40 * voltage
const curves = []
let uncertain = 0
for (let slot = 1; slot <= 126; slot++) {
  const start = slot * 25
  const reading = voltageAt(start + sample)
  if (reading > 0.8 && reading < 2) uncertain++
  const points = []
  for (let tick = -100; tick <= 350; tick++) {
    const ns = tick / 10
    points.push(`${x(ns).toFixed(1)},${y(voltageAt(start + ns)).toFixed(1)}`)
  }
  curves.push(`<polyline points="${points.join(" ")}"/>`)
}

const bit = voltageAt(13 * 25 + sample)
const result = `${uncertain} of 126 samples in the uncertain range`
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 520" font-family="sans-serif" font-size="16" fill="#183451">
<title>Receiver voltage at ${sample} ns. ${result}.</title>
<rect width="800" height="520" fill="white"/>
<text x="80" y="30" font-weight="bold">${result} at ${sample} ns</text>
<text x="80" y="55">RX voltage (V)</text>
<rect x="80" width="630" y="${y(2)}" height="48" fill="#ffe59a"/>
${[-2, 0, 0.8, 2, 3.3, 5, 6.5].map((v) => `<path d="M80 ${y(v)}h630" stroke="#ccd4de"/><text x="68" y="${y(v) + 5}" text-anchor="end">${v}</text>`).join("")}
${[-10, -5, 0, 5, 10, 15, 20, 25, 30, 35].map((t) => `<path d="M${x(t)} 70v370" stroke="${t === 0 || t === 25 ? "#75869b" : "#e5ebef"}"/><text x="${x(t)}" y="462" text-anchor="middle">${t}</text>`).join("")}
<g fill="none" stroke="#195c9b" stroke-width="1.5" stroke-opacity=".16">${curves.join("")}</g>
<path d="M${x(sample)} 70v370" stroke="#183451" stroke-dasharray="6 4" stroke-width="2"/>
<circle cx="${x(sample)}" cy="${y(bit)}" r="6" fill="#be3623" stroke="white" stroke-width="2"/>
<text x="710" y="55" text-anchor="end" fill="#ad2719">Red dot · after 13 slots · ${bit.toFixed(2)} V</text>
<text x="395" y="499" text-anchor="middle">Time from the start of each bit (ns)</text>
</svg>`
await Bun.write(`${folder}/eye.svg`, svg)
console.log("After 13 slots:", bit.toFixed(2), "V")
console.log(result)
console.log(`Open ${folder}/eye.svg in your browser`)
