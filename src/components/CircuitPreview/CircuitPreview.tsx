import {
  createSvgUrl,
  createPngUrl,
  getCompressedBase64SnippetString,
} from "@tscircuit/create-snippet-url"
import { tw } from "@site/src/tw"
import { useEffect, useMemo, useState } from "react"
import { useColorMode } from "../../hooks/use-color-mode"
import {
  normalizeCircuitPreviewCode,
  normalizeCircuitPreviewFsMap,
} from "./normalize-circuit-preview-code"
import CodeBlock from "@theme/CodeBlock"
import { useWindowSize } from "@docusaurus/theme-common"
import TscircuitIframe from "../TscircuitIframe"
import styles from "./styles.module.css"
import DrawingPreview from "./DrawingPreview"
import { hasDrawingPages, type DrawingPreviewPage } from "./drawing-urls"
import ThreeDPreview, { type ExplosionStagePreview } from "./three-d-preview"
import SchematicPreview from "./SchematicPreview"
import {
  hasSchematicSheets,
  type SchematicPreviewPage,
} from "./schematic-sheets"
import { encodeCircuitJson } from "./encode-circuit-json"
import type { ExplosionPose } from "./create-3d-asset-urls"
import { PreviewCodeSourceContext } from "./preview-code-source-context"
import { createCircuitPreviewEditorUrl } from "./create-editor-url"
import { createRenderedAssetRequest } from "./create-rendered-asset-request"
import { useRenderedAsset } from "./use-rendered-asset"

type CircuitPreviewView =
  | "code"
  | "pcb"
  | "schematic"
  | "3d"
  | "runframe"
  | "drawing"
  | "system"
  | "pinout"

const Tab = ({
  label,
  active,
  onClick,
}: { label: string; active: boolean; onClick: () => void }) => {
  const { isDarkTheme } = useColorMode()

  return (
    <button
      type="button"
      className={tw(
        `px-3 py-1 text-sm font-semibold rounded-md ${
          !isDarkTheme
            ? active
              ? "bg-white text-slate-950 shadow-sm"
              : "bg-none text-slate-500"
            : active
              ? "bg-slate-700"
              : "bg-slate-800"
        }`,
      )}
      onClick={onClick}
    >
      {label}
    </button>
  )
}

const FileTab = ({
  filename,
  active,
  onClick,
}: {
  filename: string
  active: boolean
  onClick: () => void
}) => {
  const { isDarkTheme } = useColorMode()

  return (
    <button
      type="button"
      className={tw(
        `px-3 py-1 text-xs font-mono rounded-md ${
          !isDarkTheme
            ? active
              ? "bg-slate-100 text-slate-950"
              : "text-slate-500 hover:text-slate-700"
            : active
              ? "text-white"
              : "text-slate-400 hover:text-slate-200"
        }`,
      )}
      onClick={onClick}
    >
      {filename}
    </button>
  )
}

const TryInEditorLink = ({ href }: { href: string }) => (
  <a
    className="circuit-preview-open-editor-button"
    href={href}
    target="_blank"
    rel="noopener noreferrer"
    aria-label="Open this circuit in the tscircuit editor"
    title="Open this circuit in the tscircuit editor"
  >
    <svg
      aria-hidden="true"
      className="circuit-preview-open-editor-button-icon"
      xmlns="http://www.w3.org/2000/svg"
      width="1.125rem"
      height="1.125rem"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M15 3h6v6" />
      <path d="M10 14 21 3" />
      <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
    </svg>
  </a>
)

export default function CircuitPreview({
  dangerouslyUseDifferentPreviewCode = false,
  previewCode,
  code,
  circuitJson,
  pcbImageUrl,
  schematicImageUrl,
  systemImageUrl,
  showSystemTab,
  threeDImageUrl,
  threeDModelUrl,
  explosion,
  explosionStages,
  drawingPages,
  schematicPages,
  showDrawingTab,
  showTabs = true,
  defaultView = "pcb",
  splitView = true,
  showRunFrame = false,
  hideSchematicTab = false,
  hidePCBTab = false,
  hide3DTab = false,
  hideCodeTab = false,
  showPinoutTab = false,
  browser3dView = false,
  realistic = true,
  cameraPreset,
  fsMap,
  entrypoint = undefined,
  mainComponentPath = undefined,
  schematicOnly = false,
  projectBaseUrl = "https://docs.tscircuit.com/",
  leftView,
  rightView,
  showSimulationGraph = false,
  simulationExperimentNames = [],
  defaultSimulationExperimentName,
  verticalStack = false,
  showCourtyards = false,
  showSolderMask = false,
  showDebugObjects = false,
  wrapCode = true,
}: {
  /** Only for examples that require resources unavailable to the hosted renderer. */
  dangerouslyUseDifferentPreviewCode?: boolean
  previewCode?: string
  code?: string
  /** Precompiled preview data for APIs newer than the hosted evaluator. */
  circuitJson?: Record<string, unknown>[]
  pcbImageUrl?: string
  schematicImageUrl?: string
  /** Optional pre-rendered System diagram override. */
  systemImageUrl?: string
  showSystemTab?: boolean
  threeDImageUrl?: string
  /** Prebuilt GLB matching the assembled 3D preview image. */
  threeDModelUrl?: string
  /** A single sampled 3D pose. Omit for the assembled view. */
  explosion?: ExplosionPose
  /** Named poses to step through as images and matching rotatable models. */
  explosionStages?: ExplosionStagePreview[]
  drawingPages?: DrawingPreviewPage[]
  /** Prerendered schematic sheets, shown with a pager. */
  schematicPages?: SchematicPreviewPage[]
  showDrawingTab?: boolean
  showTabs?: boolean
  defaultView?: CircuitPreviewView
  splitView?: boolean
  showRunFrame?: boolean
  hideSchematicTab?: boolean
  hidePCBTab?: boolean
  hide3DTab?: boolean
  hideCodeTab?: boolean
  showPinoutTab?: boolean
  fsMap?: Record<string, string>
  entrypoint?: string
  mainComponentPath?: string
  schematicOnly?: boolean
  browser3dView?: boolean
  /** Studio lighting for hosted 3D images. */
  realistic?: boolean
  /** Camera preset for the static 3D image, such as bottom or top-down. */
  cameraPreset?: string
  leftView?: CircuitPreviewView
  rightView?: CircuitPreviewView
  projectBaseUrl?: string
  showSimulationGraph?: boolean
  simulationExperimentNames?: string[]
  defaultSimulationExperimentName?: string
  verticalStack?: boolean
  showCourtyards?: boolean
  showSolderMask?: boolean
  showDebugObjects?: boolean
  wrapCode?: boolean
}) {
  if (
    dangerouslyUseDifferentPreviewCode !== (previewCode !== undefined) ||
    (dangerouslyUseDifferentPreviewCode &&
      (!code?.trim() || !previewCode?.trim() || fsMap))
  ) {
    throw new Error(
      "Separate preview code requires dangerouslyUseDifferentPreviewCode, code and previewCode for a single file.",
    )
  }
  const { isDarkTheme } = useColorMode()
  const windowSize = useWindowSize()
  const [currentFile, setCurrentFile] = useState<string>(
    entrypoint ?? mainComponentPath ?? Object.keys(fsMap ?? {})[0],
  )
  const normalizedCode =
    normalizeCircuitPreviewCode(previewCode ?? code) ??
    normalizeCircuitPreviewCode(Object.values(fsMap ?? {})[0]) ??
    ""
  const normalizedFsMap = normalizeCircuitPreviewFsMap(fsMap)
  const simulationExperimentNamesKey = simulationExperimentNames.join("\0")
  const [
    selectedSimulationExperimentName,
    setSelectedSimulationExperimentName,
  ] = useState(
    defaultSimulationExperimentName ?? simulationExperimentNames[0] ?? null,
  )

  useEffect(() => {
    setSelectedSimulationExperimentName(
      defaultSimulationExperimentName ?? simulationExperimentNames[0] ?? null,
    )
  }, [defaultSimulationExperimentName, simulationExperimentNamesKey])

  useEffect(() => {
    setCurrentFile(
      entrypoint ?? mainComponentPath ?? Object.keys(fsMap ?? {})[0],
    )
  }, [code, entrypoint, fsMap, mainComponentPath])

  let _showTabs = showTabs
  let _splitView = splitView
  let _defaultView = defaultView
  let _hidePCBTab = hidePCBTab
  let _hide3DTab = hide3DTab

  if (schematicOnly) {
    _showTabs = false
    _splitView = false
    _defaultView = "schematic"
    _hidePCBTab = true
    _hide3DTab = true
  }

  if (leftView || rightView) {
    _showTabs = false
    _splitView = true
    _hidePCBTab = ![leftView, rightView].includes("pcb")
    _hide3DTab = ![leftView, rightView].includes("3d")
  }

  const [view, setView] = useState<CircuitPreviewView>(
    rightView ?? _defaultView,
  )
  const hasDrawings =
    showDrawingTab ??
    Boolean(
      drawingPages?.length ||
        defaultView === "drawing" ||
        leftView === "drawing" ||
        rightView === "drawing" ||
        hasDrawingPages({
          circuitJson,
          code: normalizedCode,
          fsMap: normalizedFsMap,
        }),
    )
  // Multi-sheet schematics are split into pages client-side; custom images and
  // simulation views stay single images.
  const pageSchematicSheets =
    Boolean(schematicPages?.length) ||
    (!schematicImageUrl &&
      !showSimulationGraph &&
      hasSchematicSheets({
        circuitJson,
        code: normalizedCode,
        fsMap: normalizedFsMap,
      }))
  const hasMultipleFiles = Object.keys(normalizedFsMap ?? {}).length > 1
  const fsMapOrCode = hasMultipleFiles
    ? normalizedFsMap || normalizedCode
    : normalizedFsMap?.[currentFile] ||
      Object.values(normalizedFsMap ?? {})[0] ||
      normalizedCode

  const encodedCircuitJson = useMemo(
    () => (circuitJson ? encodeCircuitJson(circuitJson) : undefined),
    [circuitJson],
  )
  const configurePreviewUrl = (url: string) => {
    if (circuitJson) {
      const previewUrl = new URL(url)
      previewUrl.searchParams.delete("code")
      previewUrl.searchParams.delete("fs_map")
      previewUrl.searchParams.set("circuit_json", encodedCircuitJson!)
      return previewUrl.toString()
    }
    if (!mainComponentPath || typeof fsMapOrCode === "string") return url

    const separator = url.includes("?") ? "&" : "?"
    return `${url}${separator}main_component_path=${encodeURIComponent(
      mainComponentPath,
    )}`
  }

  const pcbRequest = useMemo(() => {
    if (pcbImageUrl) return { url: pcbImageUrl }
    const url = new URL(configurePreviewUrl(createSvgUrl(fsMapOrCode, "pcb")))
    if (showCourtyards) url.searchParams.set("show_courtyards", "true")
    if (showSolderMask) url.searchParams.set("show_solder_mask", "true")
    if (showDebugObjects) url.searchParams.set("show_debug_objects", "true")
    return createRenderedAssetRequest(url)
  }, [
    fsMapOrCode,
    mainComponentPath,
    showCourtyards,
    showSolderMask,
    showDebugObjects,
    circuitJson,
    pcbImageUrl,
  ])
  const showPcb =
    leftView || rightView
      ? leftView === "pcb" || rightView === "pcb"
      : view === "pcb"
  const pcbAsset = useRenderedAsset(
    pcbRequest.url,
    pcbRequest.body,
    showPcb,
    "image/svg+xml",
  )
  const systemTabEnabled =
    showSystemTab ??
    Boolean(
      systemImageUrl ||
        defaultView === "system" ||
        leftView === "system" ||
        rightView === "system",
    )
  const systemUrl = useMemo(() => {
    if (systemImageUrl) return systemImageUrl
    const url = new URL(configurePreviewUrl(createSvgUrl(fsMapOrCode, "pcb")))
    url.searchParams.set("svg_type", "system")
    return url.toString()
  }, [fsMapOrCode, mainComponentPath, circuitJson, systemImageUrl])
  const schUrl = useMemo(() => {
    if (schematicImageUrl) return schematicImageUrl
    const baseUrl = configurePreviewUrl(
      createSvgUrl(
        fsMapOrCode,
        showSimulationGraph ? "schsim" : "schematic",
        showSimulationGraph && !selectedSimulationExperimentName
          ? { simulationExperimentId: "simulation_experiment_0" }
          : undefined,
      ),
    )

    if (!showSimulationGraph || !selectedSimulationExperimentName) {
      return baseUrl
    }

    const url = new URL(baseUrl)
    url.searchParams.set(
      "simulation_experiment_name",
      selectedSimulationExperimentName,
    )
    return url.toString()
  }, [
    circuitJson,
    fsMapOrCode,
    mainComponentPath,
    selectedSimulationExperimentName,
    showSimulationGraph,
    schematicImageUrl,
  ])
  const drawingSourceUrl = useMemo(() => {
    const url = new URL(configurePreviewUrl(createSvgUrl(fsMapOrCode, "pcb")))
    url.searchParams.set("project_base_url", projectBaseUrl)
    return url.toString()
  }, [fsMapOrCode, mainComponentPath, circuitJson, projectBaseUrl])
  const pinoutUrl = useMemo(
    () => configurePreviewUrl(createSvgUrl(fsMapOrCode, "pinout")),
    [fsMapOrCode, mainComponentPath, circuitJson],
  )
  const threeDUrl = useMemo(() => {
    if (circuitJson) {
      return configurePreviewUrl(
        `https://svg.tscircuit.com/?svg_type=3d&format=png&png_width=800&png_height=600&show_infinite_grid=true&background_color=%23ffffff&realistic=${realistic}`,
      )
    }
    if (browser3dView && typeof fsMapOrCode === "string") {
      return `${createPngUrl(fsMapOrCode, "3d")}&background_color=%23ffffff`
    }

    // If fsMap is provided, use fs_map parameter instead of code
    if (normalizedFsMap) {
      const fsMapJson = JSON.stringify(normalizedFsMap)
      // Use browser-compatible base64 encoding
      const encodedFsMap = btoa(
        encodeURIComponent(fsMapJson).replace(/%([0-9A-F]{2})/g, (_match, p1) =>
          String.fromCharCode(Number.parseInt(p1, 16)),
        ),
      )

      // Construct the URL step by step for clarity
      const baseUrl = "https://svg.tscircuit.com/"
      const params: Record<string, string> = {
        svg_type: "3d",
        format: "png",
        png_width: "800",
        png_height: "600",
        show_infinite_grid: "true",
        realistic: String(realistic),
        background_color: "%23ffffff",
        fs_map: encodeURIComponent(encodedFsMap),
        main_component_path: mainComponentPath
          ? encodeURIComponent(mainComponentPath)
          : undefined,
        project_base_url: encodeURIComponent(projectBaseUrl),
      }
      const queryString = Object.entries(params)
        .filter(([, value]) => value !== undefined)
        .map(([key, value]) => `${key}=${value}`)
        .join("&")
      return `${baseUrl}?${queryString}`
    }

    const encodedCode = encodeURIComponent(
      getCompressedBase64SnippetString(
        typeof fsMapOrCode === "string" ? fsMapOrCode : normalizedCode,
      ),
    )
    return `https://svg.tscircuit.com/?svg_type=3d&format=png&png_width=800&png_height=600&show_infinite_grid=true&background_color=%23ffffff&realistic=${realistic}&code=${encodedCode}`
  }, [
    circuitJson,
    normalizedCode,
    normalizedFsMap,
    fsMapOrCode,
    browser3dView,
    realistic,
    threeDImageUrl,
    mainComponentPath,
    projectBaseUrl,
  ])

  const threeDPreview = (
    <ThreeDPreview
      sourceUrl={threeDUrl}
      cameraPreset={cameraPreset}
      imageOverride={threeDImageUrl}
      modelOverride={threeDModelUrl}
      explosion={explosion}
      stages={explosionStages}
    />
  )

  const shouldSplitCode = _splitView && windowSize !== "mobile"
  const showSimulationSelector =
    showSimulationGraph && simulationExperimentNames.length > 1

  const displayOverride = dangerouslyUseDifferentPreviewCode ? code : undefined
  const currentCode =
    displayOverride ?? normalizedFsMap?.[currentFile] ?? normalizedCode
  const [formattedCode, setFormattedCode] = useState<{
    source: string
    filename: string
    code: string
  }>()

  useEffect(() => {
    if (dangerouslyUseDifferentPreviewCode) return
    let cancelled = false
    // Load the formatter separately so it does not block the initial preview.
    import("./format-preview-code")
      .then(({ formatPreviewCode }) =>
        formatPreviewCode(currentCode, currentFile),
      )
      .then((code) => {
        if (!cancelled) {
          setFormattedCode({ source: currentCode, filename: currentFile, code })
        }
      })
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [currentCode, currentFile, dangerouslyUseDifferentPreviewCode])

  const displayCode =
    !dangerouslyUseDifferentPreviewCode &&
    formattedCode?.source === currentCode &&
    formattedCode.filename === currentFile
      ? formattedCode.code
      : currentCode.trim()
  const editorUrl = createCircuitPreviewEditorUrl({
    code: normalizedCode,
    fsMap: normalizedFsMap,
    entrypoint,
    mainComponentPath,
    currentFile,
  })

  const renderCodePane = (borderCss = "border-r") => (
    <div className={tw(`flex flex-col flex-1 basis-1/2 min-w-0`)}>
      {hasMultipleFiles && fileTabsElm}
      <div
        className={tw(
          `flex flex-1 overflow-x-auto overflow-y-auto m-0 p-0 ${borderCss} ${
            !isDarkTheme ? "border-gray-200" : "border-gray-700"
          }`,
        )}
      >
        <div
          className={`${tw("relative w-full min-w-0 min-h-[320px]")} ${styles.codePane} ${wrapCode ? styles.wrapCode : ""}`}
        >
          <PreviewCodeSourceContext.Provider value={currentCode.trim()}>
            <CodeBlock
              className={tw("w-full rounded-none shadow-none p-0 m-0 min-w-0")}
              language="tsx"
            >
              {displayCode}
            </CodeBlock>
          </PreviewCodeSourceContext.Provider>
        </div>
      </div>
    </div>
  )

  const renderPreviewImage = ({
    src,
    alt,
    imageClassName,
    hidden = false,
  }: {
    src: string
    alt: string
    imageClassName: string
    hidden?: boolean
  }) => {
    if (hidden) return null
    return (
      <div className={tw("relative w-full h-full")}>
        <img src={src} alt={alt} className={tw(`${imageClassName} h-full`)} />
      </div>
    )
  }

  const renderPcbPreview = () => {
    if (!pcbAsset.src) {
      return (
        <div role="status" className={tw("p-8 text-center text-white")}>
          {pcbAsset.error
            ? "Could not load the PCB preview."
            : "Loading PCB preview…"}
        </div>
      )
    }
    return renderPreviewImage({
      src: pcbAsset.src,
      alt: "PCB Circuit Preview",
      imageClassName:
        "w-full m-0 object-contain bg-black flex items-center justify-center",
    })
  }

  const previewHeaderElm = (showViewTabs: boolean) => (
    <div className={tw("flex items-center justify-between gap-2 px-2")}>
      <div className={tw("flex min-w-0 items-center gap-2 mt-2 mb-2")}>
        {editorUrl && <TryInEditorLink href={editorUrl} />}
        {showSimulationSelector && (
          <label className={tw("min-w-0")}>
            <select
              aria-label="Select analog simulation"
              value={selectedSimulationExperimentName ?? ""}
              onChange={(event) =>
                setSelectedSimulationExperimentName(event.target.value)
              }
              className={tw(
                `min-w-0 max-w-full rounded border px-2 py-0.5 text-sm ${
                  !isDarkTheme
                    ? "border-slate-300 bg-white text-slate-950"
                    : "border-slate-600 bg-slate-900 text-white"
                }`,
              )}
            >
              {simulationExperimentNames.map((name) => (
                <option key={name} value={name}>
                  Simulation: {name}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>
      {showViewTabs && (
        <div
          className={tw(
            `flex-inline justify-end gap-2 mt-2 mb-2 rounded-lg ${!isDarkTheme ? "bg-slate-100" : "bg-slate-800"} p-1 gap-2`,
          )}
        >
          {!shouldSplitCode && !hideCodeTab && (
            <Tab
              label="Code"
              active={view === "code"}
              onClick={() => setView("code")}
            />
          )}
          {!_hidePCBTab && (
            <Tab
              label="PCB"
              active={view === "pcb"}
              onClick={() => setView("pcb")}
            />
          )}
          {!hideSchematicTab && (
            <Tab
              label="Schematic"
              active={view === "schematic"}
              onClick={() => setView("schematic")}
            />
          )}
          {hasDrawings && (
            <Tab
              label="Drawing"
              active={view === "drawing"}
              onClick={() => setView("drawing")}
            />
          )}
          {systemTabEnabled && (
            <Tab
              label="System"
              active={view === "system"}
              onClick={() => setView("system")}
            />
          )}
          {showPinoutTab && (
            <Tab
              label="Pinout"
              active={view === "pinout"}
              onClick={() => setView("pinout")}
            />
          )}
          {!_hide3DTab && (
            <Tab
              label="3D"
              active={view === "3d"}
              onClick={() => setView("3d")}
            />
          )}
          {showRunFrame && (
            <Tab
              label="Run"
              active={view === "runframe"}
              onClick={() => setView("runframe")}
            />
          )}
        </div>
      )}
    </div>
  )

  const fileTabsElm = (
    <div className={tw("flex justify-start px-2")}>
      <div
        className={tw(
          `flex-inline justify-start gap-2 mt-2 mb-2 rounded-lg ${!isDarkTheme ? "bg-white" : "bg-slate-800"} p-1 gap-2`,
        )}
      >
        {Object.keys(fsMap ?? {}).map((filename) => (
          <FileTab
            key={filename}
            filename={filename}
            active={currentFile === filename}
            onClick={() => setCurrentFile(filename)}
          />
        ))}
      </div>
    </div>
  )

  if (leftView || rightView) {
    const renderView = (v: CircuitPreviewView, side: "left" | "right") => {
      const borderCss = side === "left" ? "border-r" : "border-l"
      if (v === "code") {
        return renderCodePane(borderCss)
      }
      const hasPreviewHeader = Boolean(editorUrl)

      const src =
        v === "system"
          ? systemUrl
          : v === "schematic"
            ? schUrl
            : v === "pinout"
              ? pinoutUrl
              : threeDUrl

      return (
        <div
          className={`${tw(
            `flex-1 basis-1/2 min-w-0 m-0 p-0 ${
              v === "pcb"
                ? "bg-black"
                : v === "schematic"
                  ? "bg-[#F5F1ED]"
                  : "bg-white"
            }`,
          )} ${styles.previewClip} circuit-preview-pane circuit-preview-pane-${v}`}
        >
          {(hasPreviewHeader || showSimulationSelector) &&
            previewHeaderElm(false)}
          <div
            className={`${styles.previewContent} ${hasPreviewHeader || showSimulationSelector ? styles.previewContentWithHeader : ""}`}
          >
            {v === "drawing" ? (
              <DrawingPreview
                sourceUrl={drawingSourceUrl}
                pages={drawingPages}
              />
            ) : v === "pcb" ? (
              renderPcbPreview()
            ) : v === "3d" ? (
              threeDPreview
            ) : v === "schematic" && pageSchematicSheets ? (
              <SchematicPreview
                src={schUrl}
                alt="SCHEMATIC Circuit Preview"
                pages={schematicPages}
              />
            ) : (
              renderPreviewImage({
                src,
                alt:
                  v === "schematic" && selectedSimulationExperimentName
                    ? `Schematic simulation preview: ${selectedSimulationExperimentName}`
                    : `${v.toUpperCase()} Circuit Preview`,
                imageClassName: `w-full m-0 object-contain ${v === "system" ? "block max-h-[800px]" : ""} ${
                  v === "schematic"
                    ? "bg-[#F5F1ED]"
                    : v === "pinout"
                      ? "bg-white"
                      : "bg-white"
                }`,
              })
            )}
          </div>
        </div>
      )
    }

    return (
      <div
        className={`${styles.previewClip} ${tw(
          `shadow-lg pt-0 pb-0 pl-0 pr-0 border ${!isDarkTheme ? "border-gray-100" : "border-gray-800"} rounded-lg mb-8`,
        )}`}
      >
        <div className={`${tw("h-full flex m-0 p-0")} ${styles.stickyPreview}`}>
          {renderView(leftView || "code", "left")}
          {renderView(rightView || "schematic", "right")}
        </div>
      </div>
    )
  }

  const CodeView =
    (view === "code" ||
      shouldSplitCode ||
      (verticalStack && hideCodeTab) ||
      (!_showTabs && windowSize === "mobile" && !hideCodeTab)) &&
    renderCodePane("border-r")

  const imageViewHasHeader =
    shouldSplitCode &&
    (Boolean(editorUrl) || _showTabs || showSimulationSelector)

  const ImageView = (view === "pcb" ||
    view === "schematic" ||
    view === "3d" ||
    view === "runframe" ||
    view === "pinout" ||
    view === "drawing" ||
    view === "system") && (
    <div
      className={`${tw(
        `flex-1 basis-1/2 min-w-0 m-0 p-0 ${
          view === "pcb"
            ? "bg-black"
            : view === "schematic"
              ? "bg-[#F5F1ED]"
              : "bg-white"
        }`,
      )} ${styles.previewClip} circuit-preview-pane circuit-preview-pane-${view}`}
    >
      {imageViewHasHeader && previewHeaderElm(_showTabs)}
      <div
        className={`${styles.previewContent} ${imageViewHasHeader ? styles.previewContentWithHeader : ""}`}
      >
        {systemTabEnabled &&
          renderPreviewImage({
            src: systemUrl,
            alt: "System block diagram",
            hidden: view !== "system",
            imageClassName:
              "block w-full max-h-[800px] m-0 object-contain bg-white",
          })}
        {view === "pcb" && renderPcbPreview()}
        {pageSchematicSheets ? (
          <div
            className={tw(
              `relative w-full h-full ${view !== "schematic" ? "hidden" : ""}`,
            )}
          >
            <SchematicPreview
              src={schUrl}
              alt="Schematic Circuit Preview"
              pages={schematicPages}
            />
          </div>
        ) : (
          renderPreviewImage({
            src: schUrl,
            alt: selectedSimulationExperimentName
              ? `Schematic simulation preview: ${selectedSimulationExperimentName}`
              : "Schematic Circuit Preview",
            hidden: view !== "schematic",
            imageClassName: "w-full m-0 object-contain bg-[#F5F1ED]",
          })
        )}
        {renderPreviewImage({
          src: pinoutUrl,
          alt: "Pinout Circuit Preview",
          hidden: view !== "pinout",
          imageClassName: "w-full m-0 object-contain bg-white",
        })}
        {view === "drawing" && (
          <div className={tw(`relative w-full h-full`)}>
            <DrawingPreview sourceUrl={drawingSourceUrl} pages={drawingPages} />
          </div>
        )}
        {view === "3d" && (
          <div className={tw(`relative w-full h-full`)}>{threeDPreview}</div>
        )}
        {showRunFrame && view === "runframe" && (
          <div className={tw(`relative w-full h-full`)}>
            <TscircuitIframe
              code={normalizedCode}
              fsMap={normalizedFsMap}
              entrypoint={entrypoint}
            />
          </div>
        )}
      </div>
    </div>
  )

  return (
    <div
      className={`${styles.previewClip} ${tw(
        `shadow-lg pt-0 pb-0 pl-0 pr-0 border ${
          !isDarkTheme ? "border-gray-100" : "border-gray-800"
        } rounded-lg mb-8`,
      )}`}
    >
      {((_showTabs && !shouldSplitCode) ||
        (editorUrl && !shouldSplitCode) ||
        (showSimulationSelector && !shouldSplitCode)) &&
        previewHeaderElm(_showTabs)}
      <div
        className={`${shouldSplitCode && !verticalStack ? styles.stickyPreview : ""} ${tw(
          `h-full flex m-0 p-0 ${
            (!_showTabs && windowSize === "mobile") || verticalStack
              ? "flex-col"
              : ""
          }`,
        )}`}
      >
        {verticalStack ? (
          <>
            {ImageView}
            {CodeView}
          </>
        ) : (
          <>
            {CodeView}
            {ImageView}
          </>
        )}
      </div>
    </div>
  )
}
