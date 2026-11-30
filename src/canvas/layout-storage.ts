import { layoutStorageKey } from "./layout-key.ts"

export const LAYOUT_KEY = layoutStorageKey(import.meta.env.BASE_URL)

export const MIN_ZOOM = 0.1
export const MAX_ZOOM = 4
export const CAMERA_LIMIT = 100_000
export const POSITION_LIMIT = 20_000
export const MAX_LAYOUT_CHARS = 100_000

export const HOME_CAMERA: Camera = { x: 48, y: 32, zoom: 1 }

export type ThemeName = "light" | "dark"

export type Camera = { x: number; y: number; zoom: number }

export type Point = { x: number; y: number }

export type LoadedLayout = {
  camera: Camera | null
  theme: ThemeName | null
  positions: Record<string, Point>
}

const emptyLayout: LoadedLayout = { camera: null, theme: null, positions: {} }

export function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value))
}

function readBounded(value: unknown, min: number, max: number) {
  if (typeof value !== "number" || !Number.isFinite(value)) return null
  return clamp(value, min, max)
}

function readCamera(value: unknown): Camera | null {
  if (!value || typeof value !== "object") return null
  const camera = value as Record<string, unknown>
  const x = readBounded(camera.x, -CAMERA_LIMIT, CAMERA_LIMIT)
  const y = readBounded(camera.y, -CAMERA_LIMIT, CAMERA_LIMIT)
  const zoom = readBounded(camera.zoom, MIN_ZOOM, MAX_ZOOM)
  if (x == null || y == null || zoom == null) return null
  return { x, y, zoom }
}

function readPositions(value: unknown, ids: readonly string[]) {
  const positions: Record<string, Point> = {}
  if (!value || typeof value !== "object") return positions
  const saved = value as Record<string, unknown>
  for (const id of ids) {
    const point = saved[id]
    if (!point || typeof point !== "object") continue
    const record = point as Record<string, unknown>
    const x = readBounded(record.x, -POSITION_LIMIT, POSITION_LIMIT)
    const y = readBounded(record.y, -POSITION_LIMIT, POSITION_LIMIT)
    if (x == null || y == null) continue
    positions[id] = { x, y }
  }
  return positions
}

export function readLayout(raw: string | null, ids: readonly string[]): LoadedLayout {
  if (raw == null || raw.length > MAX_LAYOUT_CHARS) return emptyLayout
  let parsed: unknown
  try {
    parsed = JSON.parse(raw)
  } catch {
    return emptyLayout
  }
  if (!parsed || typeof parsed !== "object") return emptyLayout
  const record = parsed as Record<string, unknown>
  if (record.version !== undefined && record.version !== 1) return emptyLayout
  const theme = record.theme === "light" || record.theme === "dark" ? record.theme : null
  return {
    camera: readCamera(record.camera),
    theme,
    positions: readPositions(record.positions, ids),
  }
}

export function readStoredLayout(ids: readonly string[]): LoadedLayout {
  try {
    return readLayout(localStorage.getItem(LAYOUT_KEY), ids)
  } catch {
    return emptyLayout
  }
}

export function positionsFor(
  items: readonly { id: string; x: number; y: number }[],
  saved: Record<string, Point>,
) {
  const positions: Record<string, Point> = {}
  for (const item of items) {
    positions[item.id] = saved[item.id] ?? { x: item.x, y: item.y }
  }
  return positions
}

export function writeLayout(layout: {
  camera: Camera
  theme: ThemeName
  positions: Record<string, Point>
}) {
  try {
    localStorage.setItem(
      LAYOUT_KEY,
      JSON.stringify({
        version: 1,
        camera: layout.camera,
        theme: layout.theme,
        positions: layout.positions,
      }),
    )
    return true
  } catch {
    return false
  }
}
