---
title: tsci quote estimate
description: Estimate PCB manufacturing costs for JLCPCB and CircuitHub
---

`tsci quote estimate` estimates the cost of manufacturing a board without placing an order. It uses JLCPCB by default or CircuitHub with `--circuithub`.

## Usage

```bash
tsci quote estimate [file] [options]
```

Pass a circuit source file or a prebuilt Circuit JSON file. If no file is specified, the CLI resolves the project's entrypoint.

## JLCPCB

Estimate the cost of 5 PCBs with 2 assembled:

```bash
tsci quote estimate board.circuit.tsx --quantity 5 --assembled 2
```

Estimate 10 bare PCBs with an ENIG surface finish:

```bash
tsci quote estimate board.circuit.tsx --quantity 10 --no-assembly --finish enig
```

The estimate includes PCB fabrication, additional manufacturing fees, assembly, parts, shipping and taxes. Assembly uses jlcsearch to look up part prices. Parts that cannot be priced are excluded and reported in warnings.

The shipping and tax estimates assume delivery to the US.

## CircuitHub

Estimate the cost of 5 assembled boards:

```bash
tsci quote estimate board.circuit.tsx --circuithub --quantity 5
```

CircuitHub estimates use pricing calibrated against real quotes and do not require a CircuitHub account or API call. The output includes fabrication, parts, assembly, total and per-board prices for the available service offers, as well as Grid Proto eligibility. Shipping and taxes are not included.

CircuitHub estimates assembled boards only. Use `--quantity` and `--json`; JLCPCB-specific options do not apply, and `--no-assembly` is not supported.

## Options

| Option | Description |
| --- | --- |
| `--quantity <count>` | Number of PCBs (default: 5) |
| `--circuithub` | Use CircuitHub instead of JLCPCB |
| `--json` | Output the estimate as JSON |

### JLCPCB options

| Option | Description |
| --- | --- |
| `--assembly` | Include assembly (default) |
| `--no-assembly` | Estimate bare PCBs only |
| `--assembled <count>` | Number of PCBs to assemble, at most `--quantity` (default: 2, or the PCB quantity if lower) |
| `--pcba <type>` | `auto` (default), `economic` or `standard`. Auto selects Economic when the board allows it |
| `--finish <finish>` | `hasl_lead_free` (default), `hasl_leaded` or `enig` |
| `--carrier <carrier>` | `dhl` (default) or `ups` |
| `--shipping-cost <usd>` | Override the estimated shipping cost |
| `--weight <kg>` | Override the estimated order weight |

## JSON output

Save estimates for the same board and quantity to separate JSON files:

```bash
tsci quote estimate board.circuit.tsx --quantity 5 --assembled 5 --json > jlcpcb-estimate.json
tsci quote estimate board.circuit.tsx --circuithub --quantity 5 --json > circuithub-estimate.json
```

These are estimates, not final manufacturer quotes. When comparing providers, account for shipping, taxes and any unpriced parts.
