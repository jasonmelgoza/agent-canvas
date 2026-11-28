const INTERACTIVE =
  "button, a, input, textarea, select, summary, [contenteditable='true'], [role='button'], [role='link'], [role='checkbox'], [role='radio'], [role='slider'], [role='tab'], [role='menuitem'], [role='combobox'], [role='textbox']"

function focusIsInteractive() {
  const active = document.activeElement
  if (!(active instanceof Element)) return false
  if (active === document.body || active === document.documentElement) return false
  return active.matches(INTERACTIVE)
}

/**
 * Space, middle-button, and empty-surface pans, plus a second touch for pinch.
 * Touch-action stays native on previews; owned gestures call preventDefault themselves.
 */
export function bindCanvasGestures(
  frame: HTMLElement,
  panFromPointer: (event: PointerEvent) => void,
) {
  let space = false
  let suppressClick = false
  const touches = new Map<number, PointerEvent>()
  const forwarded = new Set<number>()

  const disarm = () => {
    space = false
  }

  const forward = (event: PointerEvent) => {
    if (forwarded.has(event.pointerId)) return
    forwarded.add(event.pointerId)
    panFromPointer(event)
  }

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.code !== "Space" || event.repeat) return
    if (focusIsInteractive()) return
    space = true
    event.preventDefault()
  }

  const onKeyUp = (event: KeyboardEvent) => {
    if (event.code === "Space") space = false
  }

  const onVisibility = () => {
    if (document.hidden) disarm()
  }

  const onPointerDown = (event: PointerEvent) => {
    if (event.pointerType === "mouse" && event.button === 2) return

    if (event.pointerType === "touch") {
      touches.set(event.pointerId, event)
      if (touches.size >= 2) {
        event.preventDefault()
        event.stopPropagation()
        for (const point of touches.values()) forward(point)
        return
      }
    }

    const middle = event.button === 1
    const armed = space && event.button === 0 && event.pointerType === "mouse"
    if (middle || armed) {
      if (armed && focusIsInteractive()) return
      suppressClick = true
      event.preventDefault()
      event.stopPropagation()
      forward(event)
      return
    }

    if (event.button === 0 && event.target === frame) {
      frame.focus()
      forward(event)
    }
  }

  const endPointer = (event: PointerEvent) => {
    touches.delete(event.pointerId)
    forwarded.delete(event.pointerId)
  }

  const onClick = (event: MouseEvent) => {
    if (!suppressClick) return
    suppressClick = false
    event.preventDefault()
    event.stopPropagation()
  }

  const onAuxClick = (event: MouseEvent) => {
    if (event.button !== 1) return
    event.preventDefault()
    event.stopPropagation()
  }

  window.addEventListener("keydown", onKeyDown, true)
  window.addEventListener("keyup", onKeyUp, true)
  window.addEventListener("blur", disarm)
  document.addEventListener("visibilitychange", onVisibility)
  frame.addEventListener("pointerdown", onPointerDown, true)
  frame.addEventListener("pointerup", endPointer, true)
  frame.addEventListener("pointercancel", endPointer, true)
  frame.addEventListener("click", onClick, true)
  frame.addEventListener("auxclick", onAuxClick, true)

  return () => {
    disarm()
    touches.clear()
    forwarded.clear()
    window.removeEventListener("keydown", onKeyDown, true)
    window.removeEventListener("keyup", onKeyUp, true)
    window.removeEventListener("blur", disarm)
    document.removeEventListener("visibilitychange", onVisibility)
    frame.removeEventListener("pointerdown", onPointerDown, true)
    frame.removeEventListener("pointerup", endPointer, true)
    frame.removeEventListener("pointercancel", endPointer, true)
    frame.removeEventListener("click", onClick, true)
    frame.removeEventListener("auxclick", onAuxClick, true)
  }
}
