export function createRenderedAssetRequest(url: URL): {
  url: string
  body?: string
} {
  const circuitJson = url.searchParams.get("circuit_json")
  if (url.href.length <= 8000 || circuitJson === null) return { url: url.href }

  const endpoint = new URL(url)
  endpoint.searchParams.delete("circuit_json")
  return {
    url: endpoint.href,
    body: JSON.stringify({ circuit_json: circuitJson }),
  }
}
