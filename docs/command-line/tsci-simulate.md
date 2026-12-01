---
title: tsci simulate
description: Run circuit simulations from the command line
---

`tsci simulate` runs circuit simulations on your tscircuit designs:

- **Analog SPICE simulations** via `@tscircuit/eecircuit-engine`
- **PCB transient channel (signal-integrity) simulations** via `@tscircuit/signal-integrity-pipeline` and local `ngspice` (see [Signal-integrity PCB channel simulation](../guides/signal-integrity-simulation.mdx))
- **PCB return-current EM simulations** via `tsci simulate return-current` and Palace

:::note Preview
PCB transient channel simulation requires a `@tscircuit/cli` release that includes [tscircuit/cli#5947](https://github.com/tscircuit/cli/pull/5947).
:::

## Usage

```bash
tsci simulate <file> [options]
tsci simulate return-current <file> --frequency-hz <hz> [options]
```

## `tsci simulate <file>`

Runs either a PCB transient channel simulation or an analog SPICE simulation based on the Circuit JSON records in `<file>`:

- When Circuit JSON contains `simulation_pcb_transient_channel_simulation` records (declared with `<simulation.pcbtransientchannelsimulation />`), `tsci simulate` runs `RoutedPipelineSolver` from `@tscircuit/signal-integrity-pipeline` using local `ngspice` on `PATH` and writes artifacts to an output directory. PCB channel simulations cannot sit alongside `simulation_experiment` records in the same entry.
- Otherwise, `tsci simulate` generates a SPICE netlist and runs it with `@tscircuit/eecircuit-engine` (even without an explicit `simulation_experiment`), printing the simulation results table to stdout. Analog experiments support `ngspice` only; legacy `spiceEngine="pcb_spice"` fails with a migration error.

### Arguments

- `<file>` *(required)* – path to a tscircuit module (such as `.circuit.tsx`), raw Circuit JSON (`.json`), gzipped Circuit JSON (`.json.gz`), or a JSON wrapper (`{ "circuit": "./board.json.gz" }`)

### Options

- `--disable-parts-engine` – disable the parts engine during circuit evaluation (module inputs)
- `--output <directory>` – fresh output directory for PCB transient channel simulation artifacts (PCB channel simulations only; fails on analog SPICE runs or if the directory already exists)

### Analog SPICE Example

```bash
$ tsci simulate my-circuit.circuit.tsx
ngspice 1 -> ngspice 1 -> 
Note: No compatibility mode selected!


Circuit: * circuit json to spice netlist

ngspice 2 -> Doing analysis at TEMP = 27.000000 and TNOM = 27.000000

Using SPARSE 1.3 as Direct Linear Solver
Operating point simulation skipped by 'uic',
  now using transient initial conditions.

No. of Data Rows : 1011
ngspice 3 -> binary raw file "out.raw"

Index  time         v(n1)          v(n2)          v(vp_in1)      i(vsimulation_voltage_source_0)
0      1.000000e-6  6.283184e-4    6.283184e-4    1.256637e-3    -1.742483e-15                  
1      2.000000e-6  1.256637e-3    1.256637e-3    2.513274e-3    -3.485349e-15                  
2      4.000000e-6  2.513273e-3    2.513273e-3    5.026547e-3    -6.972993e-15                  
3      8.000000e-6  5.026544e-3    5.026544e-3    1.005309e-2    -1.396437e-14                  
4      1.600000e-5  1.005307e-2    1.005307e-2    2.010614e-2    -2.807686e-14                  
5      3.200000e-5  2.010598e-2    2.010598e-2    4.021195e-2    -5.737260e-14                  
```

### PCB Channel Simulation

For setup, `<simulation.pcbtransientchannelsimulation />` and `<simulation.pcbdriverreceiverchannel />` authoring, wrapper and output path rules, `capture.json` output, migration from `spiceEngine="pcb_spice"`, and troubleshooting, see [Signal-integrity PCB channel simulation](../guides/signal-integrity-simulation.mdx).

## Subcommands

### `tsci simulate return-current`

Run a PCB return-current EM simulation with Palace for a circuit containing a [`<simulation.pcbreturncurrentsimulation />`](../elements/simulation-pcbreturncurrentsimulation.mdx) declaration.

```bash
tsci simulate return-current <file> --frequency-hz <hz> [options]
```

#### Arguments

- `<file>` *(required)* – TSX module or `.json` Circuit JSON file containing a return-current experiment

#### Options

- `--frequency-hz <hz>` *(required)* – simulation frequency in Hz (finite positive number)
- `--copper-model <model>` – conductive copper model: `volumetric_copper` or `surface_impedance_copper` (default: `volumetric_copper`)
- `--output <directory>` – Palace case directory (default: `return-current`)
- `--result-json <path>` – path for the exported result Circuit JSON (default: `<output>/circuit-result.json`)
- `--experiment-id <id>` – select an experiment when the input contains several
- `--sample-layer <layer>` – reference copper layer to sample (default: `bottom`)
- `--cell-size <mm>` – current sampling pitch in mm (default: `0.1`)
- `--mesh-size <mm>` – FEM mesh target in mm (default: `2`)
- `--air-padding <mm>` – air domain padding in mm (default: `2`)
- `--order <order>` – FEM order: `1` or `2` (default: `1`)
- `--processes <count>` – MPI processes (positive integer, default: `1`)
- `--python <path>` – Python executable with Gmsh/VTK (or `PALACE_PYTHON`)
