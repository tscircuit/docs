import supportFiles from "./connector-files.json"

const boardSource = (
  routeRemaining: boolean,
) => `import BoardLayout from "./layout"

export default () => (
  <board
    width={60}
    height={40}
    schematicDisabled
    routeRemaining={${routeRemaining}}
    minTraceWidth={0.1}
    minViaPadDiameter={0.3}
    minViaHoleDiameter={0.2}
    minTraceToPadEdgeClearance={0.1}
  >
    <autoroutingphase name="Buses" phaseIndex={0} autorouter="bus_lanes" />
    <bus
      name="J1_U1"
      routingPhaseIndex={0}
      connections={[
        "J1_U1_01",
        "J1_U1_02",
        "J1_U1_03",
        "J1_U1_04",
        "J1_U1_05",
        "J1_U1_06",
      ]}
    />

    <BoardLayout />
  </board>
)`

export const connectorBusFiles = {
  "board.tsx": boardSource(false),
  ...supportFiles,
}

export const connectorBoardFiles = {
  "board.tsx": boardSource(true),
  ...supportFiles,
}
