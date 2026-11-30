/// <reference types="node" />

import { readFileSync } from "node:fs"
import { join } from "node:path"
import { describe, expect, test } from "vitest"
import { layoutStorageKey, pagesBase, ROOT_LAYOUT_KEY } from "./layout-key.ts"
import {
  LAYOUT_KEY,
  MAX_ZOOM,
  MIN_ZOOM,
  readLayout,
  writeLayout,
} from "./layout-storage.ts"

const ids = ["avatar-image", "avatar-initials"]

describe("layoutStorageKey", () => {
  test("keeps the local dev key and separates deployed bases", () => {
    expect(pagesBase(undefined)).toBe("/")
    expect(pagesBase("")).toBe("/")
    expect(pagesBase("/")).toBe("/")
    expect(pagesBase("agent-canvas")).toBe("/agent-canvas/")
    expect(layoutStorageKey("/")).toBe(ROOT_LAYOUT_KEY)
    expect(layoutStorageKey("/agent-canvas/")).toBe(
      "prototyping-canvas:layout:/agent-canvas/",
    )
    expect(layoutStorageKey("/agent-canvas/pr-preview/pr-12")).toBe(
      "prototyping-canvas:layout:/agent-canvas/pr-preview/pr-12/",
    )
    expect(layoutStorageKey("/agent-canvas/pr-preview/pr-12/")).not.toBe(
      layoutStorageKey("/agent-canvas/pr-preview/pr-13/"),
    )
    expect(LAYOUT_KEY).toBe(layoutStorageKey(import.meta.env.BASE_URL))
  })

  test("the theme boot script waits for the build to inject the key", () => {
    const html = readFileSync(join(process.cwd(), "index.html"), "utf8")
    expect(html).toContain("localStorage.getItem(__LAYOUT_STORAGE_KEY__)")
    expect(html).not.toContain(ROOT_LAYOUT_KEY)
  })
})

describe("readLayout", () => {
  test("keeps a version 1 camera, theme, and known positions", () => {
    const raw = JSON.stringify({
      version: 1,
      camera: { x: 12, y: -4, zoom: 1.5 },
      theme: "dark",
      positions: {
        "avatar-image": { x: 20, y: 30 },
        removed: { x: 1, y: 1 },
      },
      names: ["ignore me"],
    })
    expect(readLayout(raw, ids)).toEqual({
      camera: { x: 12, y: -4, zoom: 1.5 },
      theme: "dark",
      positions: { "avatar-image": { x: 20, y: 30 } },
    })
  })

  test("drops malformed data, unknown versions, and non-finite points", () => {
    expect(readLayout("{", ids).camera).toBeNull()
    expect(readLayout(JSON.stringify({ version: 9, theme: "dark" }), ids)).toEqual({
      camera: null,
      theme: null,
      positions: {},
    })
    expect(
      readLayout(
        JSON.stringify({
          version: 1,
          positions: { "avatar-image": { x: Number.NaN, y: 4 } },
        }),
        ids,
      ).positions,
    ).toEqual({})
  })

  test("clamps an older document that has no version", () => {
    const loaded = readLayout(
      JSON.stringify({
        camera: { x: 9_999_999, y: 8, zoom: 40 },
        theme: "light",
        positions: { "avatar-initials": { x: -99_999, y: 5 } },
      }),
      ids,
    )
    expect(loaded.camera).toEqual({ x: 100_000, y: 8, zoom: MAX_ZOOM })
    expect(loaded.theme).toBe("light")
    expect(loaded.positions["avatar-initials"]).toEqual({ x: -20_000, y: 5 })
    expect(loaded.camera?.zoom).toBeGreaterThanOrEqual(MIN_ZOOM)
  })
})

describe("writeLayout", () => {
  test("writes only camera, theme, and positions", () => {
    expect(
      writeLayout({
        camera: { x: 1, y: 2, zoom: 1 },
        theme: "light",
        positions: { "avatar-image": { x: 3, y: 4 } },
      }),
    ).toBe(true)
    expect(JSON.parse(localStorage.getItem(LAYOUT_KEY) ?? "")).toEqual({
      version: 1,
      camera: { x: 1, y: 2, zoom: 1 },
      theme: "light",
      positions: { "avatar-image": { x: 3, y: 4 } },
    })
  })
})
