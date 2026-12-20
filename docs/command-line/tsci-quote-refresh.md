---
title: tsci quote refresh
description: Get new CircuitHub prices for a previously uploaded board revision.
---

Use `tsci quote refresh` to compare quantities or update a preliminary
CircuitHub quote. It reuses the uploaded revision and ignores local board
edits. If the design changed, upload a new revision with
[`tsci quote create`](/command-line/tsci-quote-create#update-an-existing-project).

## Refresh the last upload

```bash
tsci quote refresh --circuithub --quantity 5,25,100 --wait
```

The CLI uses the last revision saved by `tsci quote create`. With `--wait`,
it waits for CircuitHub's board measurements before requesting new offers.
If the output still says `PRELIMINARY`, run the command again later.

## Refresh a specific revision

Pass the **revision ID** printed by `tsci quote create`. For example, if the
output shows `project 123, revision 456`, use `456`.

```bash
tsci quote refresh 456 --circuithub --quantity 100 --json
```

This requires a CircuitHub session. To connect your account, run
`tsci auth add-provider circuithub`.

## Options

- `--circuithub` selects CircuitHub and is required.
- `--quantity <counts>` accepts one quantity or a comma-separated list. It defaults to `5` even if you originally quoted a different quantity.
- `--wait` waits for measurements if they are still pending.
- `--cam-timeout <minutes>` limits that wait to 15 minutes by default.
- `--json` returns structured data. Check `camReady` before comparing the offers in `quotes`.
