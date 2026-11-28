import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { createAgent } from "@ui-sdk/react/agent"
import { beforeEach, expect, test, vi } from "vitest"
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
  expect(screen.getByText("sm")).toBeTruthy()
  expect(screen.getByText("+2")).toBeTruthy()

  await userEvent.click(screen.getByRole("button", { name: "Avatar · image" }))
  expect(writeText).toHaveBeenCalledWith("Avatar · image")
  expect(screen.getByRole("button", { name: "Avatar · image" })).toBeTruthy()
  expect((await screen.findAllByText("Copied")).length).toBeGreaterThan(0)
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
