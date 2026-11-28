import {
  createChange,
  createMove,
  createViewport,
  css,
  definePrimitive,
  live,
  type CanvasRect,
  type ChangeDetails,
  type MoveDraft,
  type MovePoint,
  type MoveReason,
  type Viewport,
  type ViewportReason,
} from "@ui-sdk/core"
import { bindCanvasGestures } from "./gestures.ts"
import {
  CAMERA_LIMIT,
  clamp,
  HOME_CAMERA,
  MAX_ZOOM,
  MIN_ZOOM,
  POSITION_LIMIT,
} from "./layout-storage.ts"
import { wheelTargetsNestedScroll } from "./scroll-routing.ts"

type BoardOptions = {
  defaultViewport?: Viewport
  defaultPositions?: Record<string, MovePoint>
  shouldFit?: boolean
  onViewportChange?: (viewport: Viewport, details: ChangeDetails<ViewportReason>) => void
  onPositionsChange?: (
    positions: Record<string, MovePoint>,
    details: ChangeDetails<MoveReason>,
  ) => void
}

type BoardState = {
  viewport: Viewport
  positions: Record<string, MovePoint>
  moving: MoveDraft | null
}

const positionBounds = {
  minX: -POSITION_LIMIT,
  minY: -POSITION_LIMIT,
  maxX: POSITION_LIMIT,
  maxY: POSITION_LIMIT,
}

function finiteCamera(value: Viewport) {
  if (![value.x, value.y, value.zoom].every(Number.isFinite)) return null
  return {
    x: clamp(value.x, -CAMERA_LIMIT, CAMERA_LIMIT),
    y: clamp(value.y, -CAMERA_LIMIT, CAMERA_LIMIT),
    zoom: clamp(value.zoom, MIN_ZOOM, MAX_ZOOM),
  }
}

function finitePositions(
  value: Record<string, MovePoint>,
  previous: Record<string, MovePoint>,
) {
  const next: Record<string, MovePoint> = {}
  for (const [key, point] of Object.entries(value)) {
    if (!point || !Number.isFinite(point.x) || !Number.isFinite(point.y)) {
      if (previous[key]) next[key] = previous[key]
      continue
    }
    next[key] = {
      x: clamp(point.x, -POSITION_LIMIT, POSITION_LIMIT),
      y: clamp(point.y, -POSITION_LIMIT, POSITION_LIMIT),
    }
  }
  return next
}

function measureItems(world: HTMLElement | null | undefined): CanvasRect | null {
  if (!world) return null
  const items = world.querySelectorAll<HTMLElement>("[data-canvas-item]")
  let left = Infinity
  let top = Infinity
  let right = -Infinity
  let bottom = -Infinity
  let count = 0
  items.forEach((item) => {
    if (item.offsetWidth === 0 && item.offsetHeight === 0) return
    count += 1
    left = Math.min(left, item.offsetLeft)
    top = Math.min(top, item.offsetTop)
    right = Math.max(right, item.offsetLeft + item.offsetWidth)
    bottom = Math.max(bottom, item.offsetTop + item.offsetHeight)
  })
  if (!count) return null
  return { left, top, right, bottom }
}

type WheelAcc = {
  dx: number
  dy: number
  mode: number
  x: number
  y: number
  zoom: boolean
}

function createWheelQueue(wheel: (event: WheelEvent) => void) {
  let frame = 0
  let acc: WheelAcc | null = null
  const flush = () => {
    frame = 0
    const current = acc
    acc = null
    if (!current) return
    wheel(
      new WheelEvent("wheel", {
        deltaX: current.dx,
        deltaY: current.dy,
        deltaMode: current.mode,
        clientX: current.x,
        clientY: current.y,
        ctrlKey: current.zoom,
        bubbles: true,
        cancelable: true,
      }),
    )
  }
  return {
    push(event: WheelEvent) {
      const zoom = event.ctrlKey || event.metaKey
      if (acc && acc.zoom !== zoom) {
        cancelAnimationFrame(frame)
        flush()
      }
      event.preventDefault()
      if (!acc) {
        acc = {
          dx: 0,
          dy: 0,
          mode: event.deltaMode,
          x: event.clientX,
          y: event.clientY,
          zoom,
        }
      }
      acc.dx += event.deltaX
      acc.dy += event.deltaY
      acc.x = event.clientX
      acc.y = event.clientY
      acc.mode = event.deltaMode
      if (!frame) frame = requestAnimationFrame(flush)
    },
    cancel() {
      cancelAnimationFrame(frame)
      frame = 0
      acc = null
    },
  }
}

const board = definePrimitive({
  name: "board",
  options: {
    defaultViewport: "value",
    defaultPositions: "value",
    shouldFit: "boolean",
    onViewportChange: "callback",
    onPositionsChange: "callback",
  },
  state: (options: BoardOptions): BoardState => ({
    viewport: options.defaultViewport ?? HOME_CAMERA,
    positions: options.defaultPositions ?? {},
    moving: null,
  }),
  live: ["viewport", "moving"],
  api: (context) => {
    const change = createChange(context)
    const viewport = createViewport<BoardState>(context, {
      key: "viewport",
      surface: () => context.element("frame"),
      minZoom: () => MIN_ZOOM,
      maxZoom: () => MAX_ZOOM,
      message: (zoom) => `Zoom ${Math.round(zoom * 100)}%`,
      set: (value, details) => {
        const next = finiteCamera(value)
        if (!next) return false
        return change("viewport", next, details)
      },
    })
    const move = createMove<BoardState>(context, {
      key: "positions",
      draft: "moving",
      scale: () => viewport.get().zoom,
      step: () => 1,
      bounds: () => positionBounds,
      label: (key) => context.props<{ label?: string }>("handle", key)?.label,
      set: (value, details) =>
        change(
          "positions",
          finitePositions(value, context.store.get().positions),
          details,
        ),
    })
    const wheelQueue = createWheelQueue((event) => viewport.wheel(event))
    context.onDestroy(() => wheelQueue.cancel())

    const api = {
      viewport,
      move,
      pushWheel(event: WheelEvent) {
        wheelQueue.push(event)
      },
      fit() {
        const surface = context.element("frame")
        if (!surface || surface.clientWidth < 2 || surface.clientHeight < 2) return false
        const rect = measureItems(context.element("world"))
        if (!rect) return false
        return viewport.fit(rect, { padding: 64, maxZoom: 1 })
      },
      resetCamera() {
        return viewport.setViewport(HOME_CAMERA, { reason: "imperative" })
      },
      zoomIn() {
        return viewport.zoomBy(1.25)
      },
      zoomOut() {
        return viewport.zoomBy(0.8)
      },
      shouldFit() {
        return context.options().shouldFit === true
      },
      run(action: string) {
        if (action === "fit") return api.fit()
        if (action === "reset") return api.resetCamera()
        if (action === "zoom-in") return api.zoomIn()
        if (action === "zoom-out") return api.zoomOut()
        return false
      },
    }
    return api
  },
  slots: (slot) => ({
    root: slot({
      attrs: () => ({
        style: css({
          position: "relative",
          height: "100%",
          overflow: "hidden",
          "overscroll-behavior-x": "none",
        }),
      }),
    }),
    frame: slot({
      attrs: () => ({
        tabindex: "0",
        "data-canvas-frame": "",
        "aria-describedby": "canvas-help",
        style: css({
          position: "absolute",
          inset: "0",
          overflow: "clip",
          "overscroll-behavior-x": "none",
          cursor: "default",
        }),
      }),
      on: {
        wheel: (event, { el, api }) => {
          if (!el || wheelTargetsNestedScroll(event, el)) return
          api.pushWheel(event)
        },
        keydown: (event, { el, api }) => {
          if (event.target !== el) return
          if (api.viewport.keydown(event)) return
          const step = event.shiftKey ? 96 : 48
          const pan =
            event.key === "ArrowLeft"
              ? [step, 0]
              : event.key === "ArrowRight"
                ? [-step, 0]
                : event.key === "ArrowUp"
                  ? [0, step]
                  : event.key === "ArrowDown"
                    ? [0, -step]
                    : null
          if (!pan) return
          event.preventDefault()
          api.viewport.panBy(pan[0], pan[1])
        },
      },
      bind: (el, { api }) => {
        const stop = bindCanvasGestures(el, (event) => api.viewport.pointerdown(event))
        let outer = 0
        let inner = 0
        if (api.shouldFit()) {
          outer = requestAnimationFrame(() => {
            inner = requestAnimationFrame(() => api.fit())
          })
        }
        return () => {
          cancelAnimationFrame(outer)
          cancelAnimationFrame(inner)
          stop()
        }
      },
    }),
    pane: slot({
      attrs: () => ({
        "data-canvas-pane": "",
        style: css({
          position: "absolute",
          inset: "0",
          overflow: "scroll",
          "scrollbar-width": "none",
          "pointer-events": "none",
          "overscroll-behavior-x": "none",
        }),
      }),
      bind: (el, { api }) => api.viewport.bindFindable(el),
    }),
    world: slot({
      attrs: () => ({
        "data-canvas-world": "",
        style: css({
          position: "absolute",
          left: "0",
          top: "0",
          "pointer-events": "auto",
          "transform-origin": "0 0",
        }),
      }),
      live: live((state, { api }) => ({
        style: api.viewport.style(state),
      })),
    }),
    item: slot<{ value: string }>({
      props: { value: "string" },
      attrs: (state, { key }) => {
        const point = state.positions[key] ?? { x: 0, y: 0 }
        return {
          "data-canvas-item": key,
          style: css({
            position: "absolute",
            left: `${point.x}px`,
            top: `${point.y}px`,
            cursor: "default",
          }),
        }
      },
      live: live((state, { api, key }) => ({
        style: api.move.style(state, key),
      })),
    }),
    handle: slot<{ value: string; label: string }>({
      props: { value: "string", label: "string" },
      attrs: (_state, { key }) => ({
        type: "button",
        "data-canvas-handle": key,
        "aria-keyshortcuts": "ArrowUp ArrowDown ArrowLeft ArrowRight",
        "aria-describedby": "canvas-move-help",
      }),
      on: {
        pointerdown: (event, { el, api, key }) => {
          if (event.button !== 0 || !el) return
          el.focus()
          api.move.pointerdown(event, key, el)
        },
        keydown: (event, { api, key }) => {
          if (event.altKey) {
            api.move.keydown(event, key)
            return
          }
          if (event.ctrlKey || event.metaKey) return
          const vector =
            event.key === "ArrowLeft"
              ? [-1, 0]
              : event.key === "ArrowRight"
                ? [1, 0]
                : event.key === "ArrowUp"
                  ? [0, -1]
                  : event.key === "ArrowDown"
                    ? [0, 1]
                    : null
          if (!vector) return
          event.preventDefault()
          event.stopPropagation()
          const distance = event.shiftKey ? 32 : 8
          api.move.moveBy([key], vector[0] * distance, vector[1] * distance, {
            reason: "move-key",
            event,
          })
        },
      },
    }),
    action: slot<{ value: string }>({
      props: { value: "string" },
      attrs: () => ({ type: "button" }),
      on: {
        click: (_event, { api, key }) => {
          api.run(key)
        },
      },
    }),
  }),
  agent: {
    actions: ["fit", "resetCamera", "zoomIn", "zoomOut"],
  },
})

export { board, HOME_CAMERA, type BoardOptions }
