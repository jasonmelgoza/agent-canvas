import { buttonVariants } from "@/components/ui/button"
import { memo, useCallback, useEffect, useLayoutEffect, useRef, useState } from "react"
import {
  BoardAction,
  BoardFrame,
  BoardHandle,
  BoardItem,
  BoardPane,
  BoardRoot,
  BoardWorld,
} from "./board-parts.tsx"
import { ItemName } from "./item-chrome.tsx"
import {
  HOME_CAMERA,
  positionsFor,
  readStoredLayout,
  writeLayout,
  type Camera,
  type Point,
  type ThemeName,
} from "./layout-storage.ts"
import { canvasItems, type CanvasItem } from "./registry.ts"

const StablePreview = memo(function StablePreview({ item }: { item: CanvasItem }) {
  const Preview = item.Preview
  return <Preview />
})

function createSession() {
  const stored = readStoredLayout(canvasItems.map((item) => item.id))
  return {
    camera: stored.camera ?? HOME_CAMERA,
    theme: stored.theme ?? "light",
    positions: positionsFor(canvasItems, stored.positions),
    shouldFit: stored.camera == null,
  }
}

function applyTheme(theme: ThemeName) {
  document.documentElement.classList.toggle("dark", theme === "dark")
  document.documentElement.style.colorScheme = theme
}

function useDocumentPanLock() {
  useEffect(() => {
    const html = document.documentElement
    const body = document.body
    const previous = {
      htmlX: html.style.overscrollBehaviorX,
      bodyX: body.style.overscrollBehaviorX,
      htmlOverflow: html.style.overflow,
      bodyOverflow: body.style.overflow,
    }
    html.style.overscrollBehaviorX = "none"
    body.style.overscrollBehaviorX = "none"
    html.style.overflow = "hidden"
    body.style.overflow = "hidden"
    return () => {
      html.style.overscrollBehaviorX = previous.htmlX
      body.style.overscrollBehaviorX = previous.bodyX
      html.style.overflow = previous.htmlOverflow
      body.style.overflow = previous.bodyOverflow
    }
  }, [])
}

function ZoomReadout({
  initialZoom,
  subscribe,
}: {
  initialZoom: number
  subscribe: (listener: (zoom: number) => void) => () => void
}) {
  const [zoom, setZoom] = useState(initialZoom)
  useEffect(() => subscribe(setZoom), [subscribe])
  return (
    <span className="min-w-10 text-center text-xs tabular-nums text-muted-foreground">
      {Math.round(zoom * 100)}%
    </span>
  )
}

function ThemeSelect({
  initial,
  onChange,
}: {
  initial: ThemeName
  onChange: (theme: ThemeName) => void
}) {
  const [theme, setTheme] = useState(initial)
  return (
    <select
      id="theme"
      name="theme"
      aria-label="Theme"
      value={theme}
      className="h-10 cursor-default rounded-lg border border-border bg-background px-2 text-xs text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
      onChange={(event) => {
        const next = event.target.value === "dark" ? "dark" : "light"
        setTheme(next)
        onChange(next)
      }}
    >
      <option value="light">Light</option>
      <option value="dark">Dark</option>
    </select>
  )
}

function MoveGlyph() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
      <circle cx="4" cy="3" r="1" fill="currentColor" />
      <circle cx="10" cy="3" r="1" fill="currentColor" />
      <circle cx="4" cy="7" r="1" fill="currentColor" />
      <circle cx="10" cy="7" r="1" fill="currentColor" />
      <circle cx="4" cy="11" r="1" fill="currentColor" />
      <circle cx="10" cy="11" r="1" fill="currentColor" />
    </svg>
  )
}

export function Workspace() {
  const [initial] = useState(createSession)
  const session = useRef({
    camera: { ...initial.camera },
    theme: initial.theme,
    positions: { ...initial.positions },
    shouldFit: initial.shouldFit,
  })
  const zoomListeners = useRef(new Set<(zoom: number) => void>())
  const timer = useRef(0)
  useDocumentPanLock()

  const save = useCallback(() => {
    const current = session.current
    writeLayout({
      camera: current.camera,
      theme: current.theme,
      positions: current.positions,
    })
  }, [])

  const schedule = useCallback(() => {
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(save, 200)
  }, [save])

  useEffect(() => {
    const flush = () => {
      window.clearTimeout(timer.current)
      save()
    }
    window.addEventListener("pagehide", flush)
    return () => {
      window.removeEventListener("pagehide", flush)
      flush()
    }
  }, [save])

  useLayoutEffect(() => {
    applyTheme(initial.theme)
  }, [initial.theme])

  const subscribeZoom = useCallback((listener: (zoom: number) => void) => {
    zoomListeners.current.add(listener)
    listener(session.current.camera.zoom)
    return () => {
      zoomListeners.current.delete(listener)
    }
  }, [])

  const onViewportChange = useCallback(
    (viewport: Camera) => {
      session.current.camera = viewport
      for (const listener of zoomListeners.current) listener(viewport.zoom)
      schedule()
    },
    [schedule],
  )

  const onPositionsChange = useCallback(
    (positions: Record<string, Point>) => {
      session.current.positions = positions
      schedule()
    },
    [schedule],
  )

  const onTheme = useCallback(
    (theme: ThemeName) => {
      session.current.theme = theme
      applyTheme(theme)
      save()
    },
    [save],
  )

  const { camera, positions, shouldFit, theme } = initial

  return (
    <BoardRoot
      className="relative h-full overflow-hidden bg-background text-foreground"
      defaultPositions={positions}
      defaultViewport={camera}
      shouldFit={shouldFit}
      onPositionsChange={onPositionsChange}
      onViewportChange={onViewportChange}
    >
      <p id="canvas-help" className="sr-only">
        Drag empty canvas to pan. Scroll to pan. Hold Control or Command and scroll, or pinch,
        to zoom. Hold Space and drag, or use the middle mouse button, to pan over previews. Plus
        and minus zoom when the canvas is focused. Arrow keys pan when the canvas is focused.
        Arrow keys move a preview when its handle is focused.
      </p>
      <p id="canvas-copy-help" className="sr-only">
        Copies this name
      </p>
      <p id="canvas-move-help" className="sr-only">
        Arrow keys move this preview. Hold Shift to move farther.
      </p>
      <BoardFrame
        aria-label="Component canvas"
        className="cursor-default outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ring"
        role="region"
      >
        <BoardPane>
          <BoardWorld>
            {canvasItems.map((item) => (
              <BoardItem key={item.id} value={item.id}>
                <div className="mb-2 flex items-center gap-1 select-none">
                  <ItemName name={item.name} />
                  <BoardHandle
                    aria-label={`Move ${item.name}`}
                    className="relative grid size-7 shrink-0 cursor-default place-items-center rounded-sm text-muted-foreground outline-none touch-none transition-[background-color] duration-150 ease-out before:absolute before:top-1/2 before:left-0 before:h-10 before:w-10 before:-translate-y-1/2 before:content-[''] hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none"
                    label={item.name}
                    value={item.id}
                  >
                    <MoveGlyph />
                  </BoardHandle>
                </div>
                <div
                  data-canvas-preview=""
                  className="grid cursor-auto place-items-center border border-border bg-background"
                  style={{ width: item.width, height: item.height }}
                >
                  <StablePreview item={item} />
                </div>
              </BoardItem>
            ))}
          </BoardWorld>
        </BoardPane>
      </BoardFrame>
      <div className="absolute top-3 right-3 z-20">
        <ThemeSelect initial={theme} onChange={onTheme} />
      </div>
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex justify-center p-3">
        <div className="pointer-events-auto flex max-w-[calc(100%-1.5rem)] flex-wrap items-center justify-center gap-1.5 rounded-[20px] bg-background p-1 shadow-[var(--shadow-border)]">
          <BoardAction
            aria-label="Zoom out"
            className={buttonVariants({ variant: "ghost", size: "sm" })}
            value="zoom-out"
          >
            −
          </BoardAction>
          <ZoomReadout initialZoom={camera.zoom} subscribe={subscribeZoom} />
          <BoardAction
            aria-label="Zoom in"
            className={buttonVariants({ variant: "ghost", size: "sm" })}
            value="zoom-in"
          >
            +
          </BoardAction>
          <BoardAction
            aria-label="Fit all"
            className={buttonVariants({ variant: "ghost", size: "sm" })}
            value="fit"
          >
            Fit
          </BoardAction>
          <BoardAction
            aria-label="Reset camera"
            className={buttonVariants({ variant: "ghost", size: "sm" })}
            value="reset"
          >
            Reset
          </BoardAction>
        </div>
      </div>
    </BoardRoot>
  )
}
