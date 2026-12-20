import { strict as assert } from "node:assert"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { test } from "node:test"
import markdownSourcePlugin from "../plugins/markdown-source-plugin.js"
import { getCameraOrbit } from "../src/components/CircuitPreview/camera-orbit"
import { create3dAssetUrls } from "../src/components/CircuitPreview/create-3d-asset-urls"
import { createCircuitPreviewEditorUrl } from "../src/components/CircuitPreview/create-editor-url"
import { normalizeCircuitPreviewCode } from "../src/components/CircuitPreview/normalize-circuit-preview-code"

test("getCameraOrbit falls back safely for Object.prototype preset names", () => {
  const defaultOrbit = getCameraOrbit()
  assert.equal(getCameraOrbit("toString"), defaultOrbit)
  assert.equal(getCameraOrbit("constructor"), defaultOrbit)
})

test("createCircuitPreviewEditorUrl ignores prototype keys and falls back from empty first file", () => {
  const fsMap = {
    "empty.tsx": "",
    "board.tsx": "export default () => <board />",
  }

  const fromProto = createCircuitPreviewEditorUrl({
    code: "",
    fsMap,
    entrypoint: "toString",
  })
  assert.ok(fromProto)
  assert.equal(new URL(fromProto).searchParams.get("file_path"), "board.tsx")

  const withoutEntrypoint = createCircuitPreviewEditorUrl({
    code: "",
    fsMap,
  })
  assert.ok(withoutEntrypoint)
  assert.equal(
    new URL(withoutEntrypoint).searchParams.get("file_path"),
    "board.tsx",
  )
})

test("create3dAssetUrls omits non-finite explosion stageProgress", () => {
  const { imageUrl, glbUrl } = create3dAssetUrls(
    "https://svg.tscircuit.com/?circuit_json=abc",
    "top-left",
    undefined,
    { throughStageRef: "stage1", stageProgress: Number.NaN },
  )

  assert.equal(new URL(imageUrl).searchParams.has("explosion_progress"), false)
  assert.equal(new URL(glbUrl).searchParams.has("explosion_progress"), false)
})

test("normalizeCircuitPreviewCode indents multiple JSX return blocks and handles CRLF", () => {
  const input = [
    "const Helper = () => (",
    '<resistor name="R1" resistance="1k" />',
    ")",
    "",
    "export default () => (",
    "<board>",
    "<Helper />",
    "</board>",
    ")",
  ].join("\r\n")

  const normalized = normalizeCircuitPreviewCode(input)
  assert.equal(
    normalized,
    [
      "const Helper = () => (",
      '  <resistor name="R1" resistance="1k" />',
      ")",
      "",
      "export default () => (",
      "  <board>",
      "  <Helper />",
      "  </board>",
      ")",
    ].join("\n"),
  )
})

test("markdown-source-plugin preserves $ replacement patterns in code blocks and flexible TabItem attributes", async () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "docs-md-plugin-"))
  try {
    const docsDir = path.join(tmpDir, "docs")
    const outDir = path.join(tmpDir, "build")
    fs.mkdirSync(docsDir, { recursive: true })
    fs.mkdirSync(outDir, { recursive: true })

    const mdx = [
      "# Intro Header",
      "",
      "```bash",
      "echo $$ && echo $& && echo $` && echo $'",
      "```",
      "",
      "<Tabs>",
      '  <TabItem label="NPM" value="npm">',
      "    npm install tscircuit",
      "  </TabItem>",
      '  <TabItem value="bun">',
      "    bun add tscircuit",
      "  </TabItem>",
      "</Tabs>",
      "",
    ].join("\n")

    fs.writeFileSync(path.join(docsDir, "guide.mdx"), mdx, "utf8")
    const plugin = markdownSourcePlugin({ siteDir: tmpDir }, {})
    await plugin.postBuild({ outDir })

    const output = fs.readFileSync(path.join(outDir, "guide.md"), "utf8")
    assert.ok(output.includes("echo $$ && echo $& && echo $` && echo $'"))
    assert.ok(output.includes("**NPM:**"))
    assert.ok(output.includes("npm install tscircuit"))
    assert.ok(output.includes("**bun:**"))
    assert.ok(output.includes("bun add tscircuit"))
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true })
  }
})
