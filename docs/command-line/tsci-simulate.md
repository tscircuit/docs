---
title: tsci simulate
description: Run circuit simulations from the command line
---

`tsci simulate` runs simulations on your circuit from the terminal. It can:

- run a [SPICE simulation](../guides/spice-simulation/introduction.mdx) and print the voltages over time
- check how a fast signal travels across your routed board ([signal integrity simulation](../guides/signal-integrity-simulation.mdx))
- show where return current flows on your board (`tsci simulate return-current`)

:::note Coming soon
Signal integrity simulation is in the next release of the tscircuit CLI.
:::

## Usage

```bash
tsci simulate <file> [options]
tsci simulate return-current <file> --frequency-hz <hz> [options]
```

## `tsci simulate <file>`

Pass the circuit file you want to simulate, such as `board.circuit.tsx` or a saved `.json` circuit.

`tsci simulate` looks at what your circuit asks for:

- If it has a `<simulation.pcbtransientchannelsimulation />`, it runs a [signal integrity simulation](../guides/signal-integrity-simulation.mdx) and saves the results to a folder. You need [ngspice](https://ngspice.sourceforge.io/) installed for this.
- Otherwise it runs a SPICE simulation and prints the results table.

It runs one kind at a time, so keep signal integrity and SPICE simulations in separate files.

### Options

- `--output <folder>` – where to save signal integrity results. Only for signal integrity simulations, and the folder must not exist yet.
- `--disable-parts-engine` – skip online part lookups when loading a `.tsx` file.

### SPICE Example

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

### Signal Integrity Example

```bash
$ tsci simulate board.circuit.tsx
Simulate DATA_TEST (1 probes)
Simulation results written to /path/to/my-board/.tscircuit/simulation-board-1764652800000
```

To set up a board for this, follow the [signal integrity simulation guide](../guides/signal-integrity-simulation.mdx).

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
