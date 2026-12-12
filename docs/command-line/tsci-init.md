---
title: tsci init
sidebar_position: 0
description: Initialize a new TSCircuit project
---

import Terminal from "@site/src/components/terminal"
import initTranscript from "@site/src/data/terminals/init.json"


`tsci init` sets up a project in the current directory by default. Pass a folder
name to create the project there instead. The command creates:

- `index.circuit.tsx` – your main circuit entrypoint
- `package.json` with the required dependencies
- `tsconfig.json`
- `.gitignore` and other configuration files

You can run the command interactively or pass `-y` to accept all defaults.

### Options
- `-y, --yes` – use defaults and skip prompts
- `--no-install` – skip installing dependencies after initialization

```bash
# Create a project in a new folder using the defaults
tsci init my-circuit -y
cd my-circuit
```

If you already have an empty project folder, run `tsci init` there instead.
To create the files without installing dependencies, use `tsci init -y --no-install`.

The project looks like this:

```text
my-circuit/
├─ index.circuit.tsx
├─ package.json
├─ tsconfig.json
└─ tscircuit.config.json
```

<Terminal {...initTranscript} />

Once the dependencies are installed, run `tsci dev` from the project folder to
preview your circuit in the browser.
