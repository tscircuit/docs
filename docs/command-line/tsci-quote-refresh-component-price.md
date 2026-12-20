---
title: tsci quote refresh-component-price
description: Refresh JLCPCB quantity pricing for one LCSC part with a tscircuit staff account.
---

`tsci quote refresh-component-price` requests the latest JLCPCB price tiers
for a single LCSC part through [JLCSearch](https://jlcsearch.tscircuit.com).
It requires a **tscircuit staff account**. For a regular part lookup, use
[`tsci search`](/command-line/tsci-search).

## Usage

```bash
tsci quote refresh-component-price <lcsc> [--json]
```

Sign in with `tsci auth login` or set `TSCIRCUIT_TOKEN` for a staff account.
Pass one LCSC part number, including the `C` prefix.

```bash
tsci quote refresh-component-price C3010797
```

The command prints the unit price in USD for each quantity tier. Add
`--json` to return the refreshed part record. To recalculate a board's cost
with the updated pricing, rerun
[`tsci quote estimate`](/command-line/tsci-quote-estimate).
