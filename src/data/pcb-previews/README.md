# Connector bus preview data

These PCB views use example 46 from the [pinned Core benchmark](https://github.com/tscircuit/core/tree/2b409b8d432c9a2a67634450eeb4f6717d7b8f13/benchmarking/srj13). The benchmark runner captures the board at the handoff to Pipeline9 and again after routing settles.

`connector-bus.json` uses `stage-2-board.json`. It includes the six routed bus traces, their twelve vias, and the PCB elements for `J1` and `U1`.

`connector-board.json` uses the PCB geometry from `board.json`, including all routed traces and vias. Neither export changes the copper geometry. The [verification report](https://github.com/tscircuit/core/blob/17e554d3ca2733c9a9723554cceff7c83009270d/benchmarking/srj13/routed/verification.json) records the routed output and clearance checks.

`connector-examples.ts` supplies both board entry points. The files in `connector-files.json` use the benchmark's original layout, nets, and imported footprint under the included MIT license. Both entry points keep the full placement as routing context. The first disables the remaining pass, and the second enables it.
