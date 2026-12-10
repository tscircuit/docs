---
title: Power Designer
description: Find, preview, and reuse power-supply reference circuits in your browser
sidebar_position: 6
---

Use [Power Designer](https://tscircuit.com/power-designer) to find reference
circuits matching your input voltage range, output voltage, and maximum load.

1. Enter your requirements and click **Find Circuits**. For example, try
   3.7–17 V input, 3.3 V output, and a 1 A load.
2. Select a reference and use the viewer tabs to inspect it. **Simulation**
   appears when simulation results are available.
3. Adjust **Parameters** when available. The preview and **TSX Usage** update
   with your selection.
4. Click **Copy TSX** below the viewer to reuse the circuit in your project, or
   **Open Reference** to open its customization page in a new tab.

![Power Designer showing a TPS62160 reference with voltage requirements, output voltage parameters, and a schematic](/img/power-designer.png)

If nothing matches, change the requirements or choose **Browse Catalog** to
view all references.

To find and download references from the terminal, use
[`tsci tools power-design`](../../command-line/tsci-tools-power-design.md).
