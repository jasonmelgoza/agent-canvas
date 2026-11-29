import { useEffect, useId, useRef, useState } from "react"

export function ItemName({ name }: { name: string }) {
  const [copied, setCopied] = useState(false)
  const [fallback, setFallback] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const liveId = useId()

  useEffect(() => {
    if (!copied) return
    const timer = window.setTimeout(() => setCopied(false), 1200)
    return () => window.clearTimeout(timer)
  }, [copied])

  useEffect(() => {
    if (!fallback) return
    inputRef.current?.focus()
    inputRef.current?.select()
  }, [fallback])

  async function copy() {
    try {
      if (!navigator.clipboard?.writeText) {
        throw new Error("Clipboard is unavailable")
      }
      await navigator.clipboard.writeText(name)
      setFallback(false)
      setCopied(true)
    } catch {
      setCopied(false)
      setFallback(true)
    }
  }

  if (fallback) {
    return (
      <input
        ref={inputRef}
        readOnly
        value={name}
        aria-label={`${name}. Select to copy`}
        className="min-w-0 cursor-text bg-transparent text-xs text-foreground outline-none"
        onFocus={(event) => event.currentTarget.select()}
      />
    )
  }

  return (
    <span className="relative flex min-w-0 items-center">
      <button
        type="button"
        className="group/name relative cursor-default bg-transparent p-0 text-left text-xs whitespace-nowrap text-muted-foreground outline-none before:absolute before:inset-x-0 before:bottom-0 before:h-10 before:content-[''] focus-visible:ring-2 focus-visible:ring-ring"
        aria-describedby="canvas-copy-help"
        onClick={() => {
          void copy()
        }}
      >
        {name}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-full left-0 z-30 mt-1 hidden bg-foreground px-1.5 py-0.5 text-[11px] leading-4 whitespace-nowrap text-background group-focus-visible/name:block group-hover/name:block"
        >
          Copy name
        </span>
      </button>
      <span id={liveId} className="sr-only" aria-live="polite">
        {copied ? "Copied" : ""}
      </span>
      {copied ? (
        <span aria-hidden="true" className="ml-2 text-[11px] text-muted-foreground">
          Copied
        </span>
      ) : null}
    </span>
  )
}
