---
title: tsci tools power-design
description: Download power-supply reference circuits matching voltage and load requirements
---

`tsci tools power-design` downloads editable power-supply reference circuits from
the [tscircuit registry](https://tscircuit.com/trending). Matches cover the requested
input voltage range, have the requested output voltage, and support at least the
requested load.

## Usage

```bash
tsci tools power-design --vin-min 10 --vin-max 24 --vout 3.3 --load 2
```

Example output:

```text
Downloaded 1 reference circuit:

Reference: https://tscircuit.com/shibosoftwaredev/power-reference-tps5430
Input: 10–24 V
Output: 3.3 V
Maximum load: 2 A
Saved to: ./power-designs/shibosoftwaredev.power-reference-tps5430

Example usage (from this directory):
  import PowerSupply from "./power-designs/shibosoftwaredev.power-reference-tps5430/dist/output-3-3/index"

  export default () => <PowerSupply />

Preview:
  tsci dev ./power-designs/shibosoftwaredev.power-reference-tps5430/dist/output-3-3/index.tsx
```

## Options

- `--vin-min <volts>` – minimum input voltage; required.
- `--vin-max <volts>` – maximum input voltage; required.
- `--vout <volts>` – output voltage; required.
- `--load <amps>` – maximum load current; required.
- `--query <query>` – registry search text (default: `power reference`).
- `--chip <name>` – search references associated with a chip instead of using `--query`.
- `-o, --output <directory>` – save circuits in a new directory (default: `power-designs`).

Only public, built references with published power requirements are matched.
The output directory must not already exist. No-match searches create no files.

For the browser workflow, see [Power Designer](../guides/importing-modules-and-chips/using-power-designer.md).
