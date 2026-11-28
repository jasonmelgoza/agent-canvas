export function elementCanScroll(element: HTMLElement, deltaX: number, deltaY: number) {
  const style = getComputedStyle(element)
  const allows = (overflow: string) =>
    overflow === "auto" || overflow === "scroll" || overflow === "overlay"
  const absX = Math.abs(deltaX)
  const absY = Math.abs(deltaY)

  if (absY >= absX && allows(style.overflowY)) {
    const max = element.scrollHeight - element.clientHeight
    if (max > 1) {
      if (deltaY > 0 && element.scrollTop < max - 1) return true
      if (deltaY < 0 && element.scrollTop > 0) return true
    }
  }

  if (absX > absY && allows(style.overflowX)) {
    const max = element.scrollWidth - element.clientWidth
    if (max > 1) {
      if (deltaX > 0 && element.scrollLeft < max - 1) return true
      if (deltaX < 0 && element.scrollLeft > 0) return true
    }
  }

  return false
}

export function wheelTargetsNestedScroll(event: WheelEvent, boundary: Element) {
  if (event.ctrlKey || event.metaKey) return false
  let node: Element | null = event.target instanceof Element ? event.target : null
  while (node && node !== boundary) {
    if (
      node instanceof HTMLElement &&
      !node.hasAttribute("data-canvas-pane") &&
      elementCanScroll(node, event.deltaX, event.deltaY)
    ) {
      return true
    }
    node = node.parentElement
  }
  return false
}
