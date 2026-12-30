---
title: tsci quote estimate
description: Estimate PCB fabrication, parts, and assembly costs for a batch of boards at JLCPCB or CircuitHub.
---

To estimate the cost of **100 fully assembled boards** at JLCPCB, run this
command in your tscircuit project directory.

```bash
tsci quote estimate --quantity 100 --assembled 100
```

`--quantity` sets how many PCBs to fabricate. `--assembled` sets how many of
those PCBs get components. With `--quantity 100` alone, the estimate covers
**2 assembled boards and 98 bare PCBs**.

[![Terminal summary for 100 CH32X035 NEMA17 stepper driver boards with JLCPCB fabrication, assembly, parts, shipping, and taxes](/img/tsci-quote-estimate-nema17-100.png)](/img/tsci-quote-estimate-nema17-100.png)

In this NEMA17 example, the boards, assembly, and parts cost an estimated
$329.59. Shipping, duties, fees, and taxes bring the estimate to **$856.17
for the batch**, or **$8.56 per assembled board**.

## Choose a board

Without a file argument, `tsci quote estimate` looks for your project's
entry point. You can also pass a source file or a `circuit.json` file from
[`tsci build`](/command-line/tsci-build).

```bash
# Fabricate 100 bare PCBs
tsci quote estimate index.circuit.tsx --quantity 100 --no-assembly

# Fabricate 100 PCBs and assemble 10 of them
tsci quote estimate dist/index/circuit.json --quantity 100 --assembled 10
```

## Estimate a JLCPCB panel

Count each design once per panel. Two identical sensor boards and one
controller board count as **two designs**.

This example estimates the cost of five fully assembled panels.

```bash
tsci quote estimate panel.circuit.tsx --quantity 5 --assembled 5 --panel-designs 2
```

The CLI estimates the PCB panel fee for 5 or 10 panels with 2–10 designs.
It covers 2- or 4-layer panels made from 1.6 mm FR4 with leaded or lead-free
HASL. Both dimensions must be between 20 and 100 mm.

If the fee is unknown, the CLI leaves it out and shows a **Partial total**.

## Read the JLCPCB estimate

The summary shows the batch total and per-board cost in USD. **Merchandise
total** covers fabrication, additional fees, assembly, and parts. **Grand
total** adds estimated shipping, duties, and taxes for delivery to the US.
For a partial assembly run, the grand total per assembled board includes the
cost of the bare boards too.

The CLI looks up component prices on [JLCSearch](https://jlcsearch.tscircuit.com).
Check the warnings below the bill of materials (BOM). Parts the CLI can't
price are excluded from the parts and assembly costs. The command estimates
costs without placing an order. Checkout prices can differ.

## JLCPCB options

| Option | Effect |
| --- | --- |
| `--quantity` | Number of PCBs to fabricate. Defaults to `5`. |
| `--assembled` | Number to assemble, up to `--quantity`. Defaults to `2`, or `1` when ordering a single PCB. |
| `--panel-designs` | Number of distinct designs per panel. Defaults to `1`. |
| `--assembly` / `--no-assembly` | Include assembly (the default) or quote bare PCBs only. |
| `--pcba` | Choose `economic` or `standard`. The default, `auto`, selects Economic when the order qualifies. |
| `--finish` | Set the surface finish to `hasl_lead_free` (default), `hasl_leaded`, or `enig`. |
| `--carrier` | Use `dhl` (default) or `ups` for the grand total. |
| `--weight` | Override the estimated shipping weight with the order weight in kilograms. |
| `--shipping-cost` | Use the shipping cost in USD from checkout for the selected carrier. |

## Save the estimate as JSON

Use `--json` with a built circuit to save the breakdown for a script or CI job.

```bash
tsci quote estimate dist/index/circuit.json --quantity 100 --assembled 100 --json > quote.json
```

For JLCPCB, read `summary.grandTotal.total` for the batch and
`summary.grandTotal.perBoard` for the unit cost. If `partial` is `true`,
check `warnings` and `excludedBomLines` before comparing totals.

## Estimate CircuitHub prices

```bash
tsci quote estimate --circuithub --quantity 100
```

CircuitHub estimates include boards, parts, and assembly for each service
option. They exclude shipping and tax. Use `--quantity` for the number of
assembled boards and `--json` for structured output. JLCPCB-specific options
such as `--assembled` and `--carrier` don't apply.

To request offers directly from CircuitHub, use
[`tsci quote create`](/command-line/tsci-quote-create). See
[`tsci quote`](/command-line/tsci-quote) for all quoting commands.
