import { createRenderedAssetRequest } from "./create-rendered-asset-request"

export interface ExplosionPose {
  throughStageRef?: string
  stageProgress?: number
}

export function create3dAssetUrls(
  renderUrl: string,
  cameraPreset?: string,
  imageOverride?: string,
  explosion?: ExplosionPose,
) {
  const url = new URL(renderUrl)
  // svg3 owns the model cache populated by image rendering.
  url.host = "svg3.tscircuit.com"
  url.searchParams.set("svg_type", "3d")
  url.searchParams.set("format", "png")
  if (cameraPreset) url.searchParams.set("camera_preset", cameraPreset)
  if (explosion?.throughStageRef !== undefined)
    url.searchParams.set("explosion_stage", explosion.throughStageRef)
  if (explosion?.stageProgress !== undefined)
    url.searchParams.set("explosion_progress", String(explosion.stageProgress))
  // Real boards exceed URL limits. Keep their compressed input in a POST body
  // shared by the image and model requests, so the cache sees the same circuit.
  const imageRequest = createRenderedAssetRequest(url)
  const modelUrl = new URL(imageRequest.url)
  for (const option of [
    "svg_type",
    "view",
    "camera_preset",
    "png_width",
    "png_height",
    "png_density",
    "background_color",
    "background_opacity",
    "zoom_multiplier",
    "show_infinite_grid",
    "realistic",
  ])
    modelUrl.searchParams.delete(option)
  modelUrl.searchParams.set("format", "glb")
  return {
    imageUrl: imageOverride ?? imageRequest.url,
    glbUrl: modelUrl.href,
    requestBody: imageRequest.body,
    imageRequestBody: imageOverride ? undefined : imageRequest.body,
  }
}
