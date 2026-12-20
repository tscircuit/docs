---
title: tsci quote
description: Estimate PCB costs, request CircuitHub quotes, and refresh pricing.
---

`tsci quote` helps you compare manufacturing costs before placing an order.
Start with an estimate to keep your board files local. To get offers from
CircuitHub, upload a design once and request new quantities from the same
revision.

## Usage

```bash
tsci quote <subcommand> [options]
```

## Subcommands

- [`tsci quote estimate`](/command-line/tsci-quote-estimate) estimates fabrication, parts, and assembly costs for JLCPCB or CircuitHub.
- [`tsci quote create`](/command-line/tsci-quote-create) uploads a KiCad project to CircuitHub and requests offers for one or more quantities. Use `--dry-run` to inspect the files locally.
- [`tsci quote refresh`](/command-line/tsci-quote-refresh) gets updated offers for a CircuitHub revision without uploading the board again.
- [`tsci quote refresh-component-price`](/command-line/tsci-quote-refresh-component-price) refreshes JLCPCB price tiers for one LCSC part. This requires a tscircuit staff account.

## Estimate 100 assembled boards

Run this command in your project directory. Set both quantities to `100` so
every board gets components.

```bash
tsci quote estimate --quantity 100 --assembled 100
```

[![JLCPCB estimate for 100 CH32X035 NEMA17 stepper drivers showing a total of $856.17 and $8.56 per assembled board](/img/tsci-quote-estimate-nema17-100.png)](/img/tsci-quote-estimate-nema17-100.png)

The NEMA17 example includes estimated shipping, duties, and taxes for US
delivery. CircuitHub prices exclude shipping and taxes. See
[how to read the estimate](/command-line/tsci-quote-estimate#read-the-jlcpcb-estimate)
for a breakdown.
