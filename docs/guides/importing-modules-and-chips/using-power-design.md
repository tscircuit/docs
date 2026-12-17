---
title: Power Design
description: Find, preview, and reuse power-supply reference circuits in your browser
sidebar_position: 6
---

Use [Power Design](https://tscircuit.com/power-design) to find reference
circuits matching your input voltage range, output voltage, and maximum load.

1. Enter your requirements and click **Find Circuits**. For example, try
   3.7–17 V input, 3.3 V output, and a 1 A load.
2. Select a reference and use the viewer tabs to inspect it. **Simulation**
   appears when simulation results are available.
3. Adjust **Parameters** when available. The preview and **TSX Usage** update
   with your selection.
4. For a published reference, click **Copy TSX** below the viewer to reuse the
   circuit in your project, or **Open Reference** to customize it in a new tab.
   For a built-in example, click **Open in Editor** to edit the circuit.

![Power Design showing a TPS62160 reference with voltage requirements, output voltage parameters, and a schematic](/img/power-design.png)

If nothing matches, change the requirements or choose **Browse Catalog** to
view all references.

To find and download references from the terminal, use
[`tsci tools power-design`](../../command-line/tsci-tools-power-design.md).
