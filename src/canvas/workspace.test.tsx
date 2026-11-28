import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { createAgent } from "@ui-sdk/react/agent"
import { beforeEach, expect, test, vi } from "vitest"
import { canvasItems } from "./registry.ts"
import { Workspace } from "./workspace.tsx"

beforeEach(() => {
  vi.stubGlobal("navigator", navigator)
})

test("mounts every avatar preview with a copyable name and a move handle", async () => {
  const writeText = vi.fn<(text: string) => Promise<void>>().mockResolvedValue(undefined)
  Object.defineProperty(navigator, "clipboard", {
    configurable: true,
    value: { writeText },
  })
  render(<Workspace />)

  for (const name of [
    "Avatar · image",
    "Avatar · initials fallback",
    "Avatar · sizes",
    "Avatar · group/stack",
  ]) {
    expect(screen.getByRole("button", { name })).toBeTruthy()
    expect(screen.getByRole("button", { name: `Move ${name}` })).toBeTruthy()
  }

  expect(screen.getByRole("region", { name: "Component canvas" })).toBeTruthy()
  expect(screen.getByRole("button", { name: "Fit all" })).toBeTruthy()
  expect(screen.getByRole("button", { name: "Reset camera" })).toBeTruthy()
  expect(screen.getByRole("combobox", { name: "Theme" })).toBeTruthy()
  expect(screen.getByText("NV")).toBeTruthy()
  expect(screen.getAllByText("sm").length).toBeGreaterThan(0)
  expect(screen.getByText("+2")).toBeTruthy()

  await userEvent.click(screen.getByRole("button", { name: "Avatar · image" }))
  expect(writeText).toHaveBeenCalledWith("Avatar · image")
  expect(screen.getByRole("button", { name: "Avatar · image" })).toBeTruthy()
  expect((await screen.findAllByText("Copied")).length).toBeGreaterThan(0)
})

test("mounts every button preview", () => {
  render(<Workspace />)

  for (const name of [
    "Button · variants",
    "Button · sizes",
    "Button · with icon",
    "Button · disabled & loading",
  ]) {
    expect(screen.getByRole("button", { name })).toBeTruthy()
    expect(screen.getByRole("button", { name: `Move ${name}` })).toBeTruthy()
  }

  expect(screen.getAllByRole("button", { name: "Action" })).toHaveLength(6)
  expect(screen.getAllByRole("button", { name: "Label" })).toHaveLength(4)
  expect(screen.getByRole("button", { name: "Add" })).toBeTruthy()
  expect(screen.getByRole("button", { name: "Create" })).toBeTruthy()
  expect(screen.getByRole("button", { name: "Next" })).toBeTruthy()
  const save = screen.getByRole("button", { name: "Save" })
  const saving = screen.getByRole("button", { name: "Saving" })
  expect((save as HTMLButtonElement).disabled).toBe(true)
  expect((saving as HTMLButtonElement).disabled).toBe(true)
  expect(saving.getAttribute("aria-busy")).toBe("true")
})

test("keeps saved avatar positions and shows new button previews", () => {
  localStorage.setItem(
    "prototyping-canvas:layout",
    JSON.stringify({
      version: 1,
      camera: { x: 48, y: 32, zoom: 1 },
      theme: "dark",
      positions: {
        "avatar-image": { x: 20, y: 30 },
        "avatar-initials": { x: 300, y: 40 },
        "avatar-sizes": { x: 70, y: 300 },
        "avatar-group": { x: 410, y: 310 },
      },
    }),
  )
  render(<Workspace />)

  expect(canvasItems.find((item) => item.id === "avatar-image")).toMatchObject({
    name: "Avatar · image",
    x: 64,
    y: 56,
    width: 112,
    height: 112,
  })
  expect(document.documentElement.classList.contains("dark")).toBe(true)

  const image = document.querySelector('[data-canvas-item="avatar-image"]')
  expect(image).toBeTruthy()
  expect((image as HTMLElement).style.left).toBe("20px")
  expect((image as HTMLElement).style.top).toBe("30px")

  for (const item of canvasItems) {
    if (!item.id.startsWith("button-")) continue
    const node = document.querySelector(`[data-canvas-item="${item.id}"]`)
    expect(node).toBeTruthy()
    expect((node as HTMLElement).style.left).toBe(`${item.x}px`)
    expect((node as HTMLElement).style.top).toBe(`${item.y}px`)
  }
})

test("a broken saved layout still shows the registry", () => {
  localStorage.setItem("prototyping-canvas:layout", "{not json")
  render(<Workspace />)
  expect(screen.getByRole("button", { name: "Avatar · sizes" })).toBeTruthy()
})

test("an agent can find the canvas and its camera actions", () => {
  const agent = createAgent()
  render(<Workspace />)
  const components = agent.snapshot().filter((entry) => !entry.offPage && entry.component !== "more")
  for (const entry of components) {
    expect(entry.label, `${entry.component} ${entry.ref} has no name`).toBeTruthy()
  }
  const canvas = components.find((entry) => entry.label === "Component canvas")
  expect(canvas?.actions).toEqual(expect.arrayContaining(["fit", "resetCamera", "zoomIn", "zoomOut"]))
})
