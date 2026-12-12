---
title: tsci simulate
description: Run circuit simulations from the command line
---

Choose the simulation that answers your question.

| Question | Command | Result |
| --- | --- | --- |
| How does a circuit behave over time? | `tsci simulate <file>` with an [analog SPICE experiment](../guides/spice-simulation/introduction.mdx) | A table in the terminal |
| What voltage reaches a chip after traveling along a PCB trace? | `tsci simulate <file>` with a [PCB channel simulation](../guides/signal-integrity-simulation.mdx) | A folder with voltage samples |
| Where does current flow back through the board? | `tsci simulate return-current <file>` | A return-current simulation using Palace |

## Usage

```bash
tsci simulate <file> [options]
```

### Arguments
- `file` *(required)* – path to a tscircuit `.tsx` or `.circuit.json` file

### Options
- `--disable-parts-engine` – disable the parts engine during circuit evaluation
- `--output <directory>` – where to save signal integrity results (must not exist yet)

## Signal integrity

Follow the [two-chip example](../guides/signal-integrity-simulation.mdx) to install ngspice and set up the chip models.

```bash
tsci simulate board.circuit.tsx --output first-run
```

Each `<simulation.pcbtransientchannelsimulation>` writes a `channelSimulations/<id>/capture.json` file inside the results folder. Without `--output`, the CLI creates a timestamped folder under `.tscircuit/`. Analog experiments reject `--output`.

Keep analog experiments and PCB channel simulations in separate input files. If an older design uses `spiceEngine="pcb_spice"`, migrate to `<simulation.pcbtransientchannelsimulation>` and regenerate any saved Circuit JSON.

## PCB return current

Pass a TSX or Circuit JSON file that declares a [return-current experiment](../elements/simulation-pcbreturncurrentsimulation.mdx).

```bash
tsci simulate return-current board.circuit.tsx --frequency-hz 1000000
```

Run `tsci simulate return-current --help` for solver and output options.

## Analog SPICE example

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
