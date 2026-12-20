import { createSnippetUrl } from "@tscircuit/create-snippet-url"

const getOwnFileContent = (
  fsMap: Record<string, string> | undefined,
  filename: string | undefined,
): string | undefined =>
  filename && fsMap && Object.prototype.hasOwnProperty.call(fsMap, filename)
    ? fsMap[filename]
    : undefined

export const createCircuitPreviewEditorUrl = ({
  code,
  fsMap,
  entrypoint,
  mainComponentPath,
  currentFile,
}: {
  code: string
  fsMap?: Record<string, string>
  entrypoint?: string
  mainComponentPath?: string
  currentFile?: string
}): string | undefined => {
  const fsKeys = Object.keys(fsMap ?? {})
  const preferredFile =
    [entrypoint, mainComponentPath, currentFile].find((filename) => {
      const content = getOwnFileContent(fsMap, filename)
      return typeof content === "string" && content.trim().length > 0
    }) ??
    fsKeys.find((filename) => fsMap?.[filename]?.trim().length) ??
    fsKeys[0]
  const editorSource = getOwnFileContent(fsMap, preferredFile) ?? code

  if (!editorSource.trim()) return undefined
  if (!fsMap || fsKeys.length < 2) {
    return createSnippetUrl(editorSource, "board")
  }

  // The editor decodes a gzipped JSON file map from the same hash as snippets.
  const url = new URL(createSnippetUrl(JSON.stringify(fsMap), "board"))
  if (preferredFile) {
    url.searchParams.set("file_path", preferredFile)
  }
  return url.toString()
}
