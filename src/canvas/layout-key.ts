/** Unsuffixed key used by local dev, where Vite's base is `/`. */
export const ROOT_LAYOUT_KEY = "prototyping-canvas:layout"

/** Normalize a Pages path so Vite asset URLs resolve under that directory. */
export function pagesBase(raw: string | undefined): string {
  const value = raw?.trim() ?? ""
  if (value === "" || value === "/") return "/"
  const withLeading = value.startsWith("/") ? value : `/${value}`
  return withLeading.endsWith("/") ? withLeading : `${withLeading}/`
}

/**
 * localStorage key for this deployment. Production and each PR preview are
 * different paths on the same github.io origin, so the key includes the base.
 * Local dev keeps the original key.
 */
export function layoutStorageKey(base: string): string {
  const normalized = pagesBase(base)
  if (normalized === "/") return ROOT_LAYOUT_KEY
  return `${ROOT_LAYOUT_KEY}:${normalized}`
}
