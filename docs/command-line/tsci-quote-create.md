---
title: tsci quote create
description: Request CircuitHub manufacturing offers for one or more board quantities.
---

`tsci quote create` generates a KiCad project, uploads it to CircuitHub, and
requests prices for assembled boards. It does not place an order. To estimate
costs without uploading your design, use
[`tsci quote estimate`](/command-line/tsci-quote-estimate).

## Preview the files locally

```bash
tsci quote create --circuithub --dry-run --output-dir ./quote-files
```

This writes the KiCad project, schematic, and PCB to `./quote-files`.
A dry run skips sign-in and upload. You can pass a source file or
`circuit.json` after `create`, or omit the file to use the project's entry point.

## Request a quote

Connect your CircuitHub account once.

```bash
tsci auth add-provider circuithub
```

To create a new project, replace `$WORKSPACE` with the workspace slug from
your CircuitHub URL and `$CLASSIFICATION` with the board's export classification.
This example requests offers for 5, 25, and 100 boards in one upload.

```bash
tsci quote create --circuithub \
  --workspace "$WORKSPACE" \
  --export-classification "$CLASSIFICATION" \
  --quantity 5,25,100 --wait
```

The CLI prints the project and revision IDs, parts matched by CircuitHub,
and offers by quantity. Compare the ship dates, totals, and per-board prices.
The offers exclude shipping and taxes.

## Update an existing project

When the design changes, use the project's numeric ID to upload a new
revision. The CLI remembers the workspace after a successful upload.

```bash
tsci quote create --circuithub --project "$PROJECT_ID" --quantity 100
```

If only the quantity changed, use
[`tsci quote refresh`](/command-line/tsci-quote-refresh) with the previous
revision ID. You can also refresh a preliminary quote after CircuitHub
finishes measuring the board.

## Options

| Option | Effect |
| --- | --- |
| `--circuithub` | Select CircuitHub. Required, including for dry runs. |
| `--workspace <slug>` | Choose the workspace. Defaults to `CIRCUITHUB_WORKSPACE` or the saved workspace. |
| `--name <name>` | Name the new project. Defaults to the file or directory name. |
| `--export-classification <code>` | Supply the board's classification for a new project. The CLI accepts `EAR99`, `not_export_controlled`, `ITAR`, or an ECCN. |
| `--project <id>` | Add a revision to an existing project using its saved classification. |
| `--quantity <counts>` | Request one quantity or a comma-separated list. Defaults to `5`. |
| `--dry-run` | Generate files locally without uploading or requesting prices. |
| `--output-dir <dir>` | Save a local copy of the generated KiCad files. |
| `--wait` | Wait for CircuitHub to measure the board before requesting prices. |
| `--cam-timeout <minutes>` | Limit the measurement wait. Defaults to `15` minutes. Prices may still be preliminary after a timeout. |
| `--json` | Print the result as JSON, including `revisionId`, `camReady`, and `quotes` after an upload. |
