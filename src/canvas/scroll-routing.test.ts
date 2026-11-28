import { describe, expect, test } from "vitest"
import { elementCanScroll, wheelTargetsNestedScroll } from "./scroll-routing.ts"

function box(
  metrics: Partial<
    Pick<HTMLElement, "scrollHeight" | "clientHeight" | "scrollTop" | "scrollWidth" | "clientWidth" | "scrollLeft">
  >,
) {
  const element = document.createElement("div")
  element.style.overflowY = "auto"
  element.style.overflowX = "auto"
  document.body.append(element)
  for (const [key, value] of Object.entries(metrics)) {
    Object.defineProperty(element, key, { configurable: true, value })
  }
  return element
}

describe("elementCanScroll", () => {
  test("lets a vertical scroller consume until its edge", () => {
    const element = box({ scrollHeight: 200, clientHeight: 100, scrollTop: 0 })
    expect(elementCanScroll(element, 0, 10)).toBe(true)
    expect(elementCanScroll(element, 0, -10)).toBe(false)
  })

  test("stops at the bottom so the canvas can pan", () => {
    const element = box({ scrollHeight: 200, clientHeight: 100, scrollTop: 100 })
    expect(elementCanScroll(element, 0, 10)).toBe(false)
    expect(elementCanScroll(element, 0, -10)).toBe(true)
  })
})

describe("wheelTargetsNestedScroll", () => {
  test("ignores the canvas pane and yields to a preview scroller", () => {
    const frame = document.createElement("div")
    document.body.append(frame)
    const pane = document.createElement("div")
    pane.setAttribute("data-canvas-pane", "")
    pane.style.overflowY = "scroll"
    Object.defineProperty(pane, "scrollHeight", { value: 500 })
    Object.defineProperty(pane, "clientHeight", { value: 100 })
    Object.defineProperty(pane, "scrollTop", { value: 0 })
    const scroller = box({ scrollHeight: 300, clientHeight: 80, scrollTop: 10 })
    const target = document.createElement("span")
    scroller.append(target)
    pane.append(scroller)
    frame.append(pane)
    let nested = false
    target.addEventListener("wheel", (event) => {
      nested = wheelTargetsNestedScroll(event, frame)
    })
    target.dispatchEvent(new WheelEvent("wheel", { deltaY: 12, bubbles: true, cancelable: true }))
    expect(nested).toBe(true)
  })

  test("gives modified wheel zoom priority over a scroller", () => {
    const frame = document.createElement("div")
    document.body.append(frame)
    const scroller = box({ scrollHeight: 300, clientHeight: 80, scrollTop: 10 })
    frame.append(scroller)
    let nested = true
    scroller.addEventListener("wheel", (event) => {
      nested = wheelTargetsNestedScroll(event, frame)
    })
    scroller.dispatchEvent(
      new WheelEvent("wheel", { deltaY: 12, ctrlKey: true, bubbles: true, cancelable: true }),
    )
    expect(nested).toBe(false)
  })
})
