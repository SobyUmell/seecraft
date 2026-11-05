"use client"

import { useEditor } from "@craftjs/core"
import { useState, type PointerEvent as ReactPointerEvent } from "react"
import {
  setResponsiveProp,
  useEditorViewport,
  type ScreenBox,
} from "@/entities/block"
import { cn } from "@workspace/ui/lib/utils"

type ResizeAxis = "x" | "y" | "xy"

type Size = { width: number; height: number }

/** Smallest size, in layout px, a block can be dragged down to. */
const minBlockSize = 16

/** Containers grow with their children, so dragging sets a minimum height. */
const containerNodeNames = new Set(["CanvasBlock", "Canvas", "FormBlock"])

/** camelCase prop name → CSS property name, e.g. minHeight → min-height. */
function cssName(key: string) {
  return key.replace(/[A-Z]/g, (char) => `-${char.toLowerCase()}`)
}

const handleClassName =
  "fixed z-20 touch-none rounded-full border-2 border-primary bg-background shadow-sm transition-colors hover:bg-primary"

type BlockResizeHandlesProps = {
  nodeId: string
  /** The selected block's on-screen rectangle. */
  box: ScreenBox
}

/**
 * Right, bottom and corner handles around a selected block. Dragging writes
 * its width/height props for the current viewport.
 */
export function BlockResizeHandles({ nodeId, box }: BlockResizeHandlesProps) {
  const { actions, query } = useEditor()
  const viewport = useEditorViewport()
  const [dragSize, setDragSize] = useState<Size | null>(null)

  function startResize(
    axis: ResizeAxis,
    event: ReactPointerEvent<HTMLDivElement>
  ) {
    const node = query.node(nodeId).get()
    const element = node?.dom
    if (!element) {
      return
    }

    event.preventDefault()
    event.stopPropagation()

    const handle = event.currentTarget
    const startX = event.clientX
    const startY = event.clientY
    // offset* sizes are layout px; the bounding rect is on-screen px. Their
    // ratio is the React Flow zoom, which pointer deltas must be divided by.
    const startWidth = element.offsetWidth
    const startHeight = element.offsetHeight
    const scale =
      startWidth > 0 ? element.getBoundingClientRect().width / startWidth : 1
    const heightKey = containerNodeNames.has(node.data.name)
      ? "minHeight"
      : "height"
    // Blocks use `transition-all`, which would animate every size change and
    // make the block trail behind the cursor; switched off for the drag.
    const initialTransition = element.style.transition
    let latest: { width?: number; height?: number } | null = null

    element.style.transition = "none"
    handle.setPointerCapture(event.pointerId)

    const onMove = (moveEvent: PointerEvent) => {
      const width =
        axis === "y"
          ? undefined
          : Math.max(
              minBlockSize,
              Math.round(startWidth + (moveEvent.clientX - startX) / scale)
            )
      const height =
        axis === "x"
          ? undefined
          : Math.max(
              minBlockSize,
              Math.round(startHeight + (moveEvent.clientY - startY) / scale)
            )

      // Preview by writing straight to the element: no Craft state update,
      // history entry, serialization or React re-render per pointer move.
      if (width !== undefined) {
        element.style.width = `${width}px`
      }
      if (height !== undefined) {
        element.style.setProperty(cssName(heightKey), `${height}px`)
      }

      latest = { width, height }
      setDragSize({
        width: width ?? startWidth,
        height: height ?? startHeight,
      })
    }

    const onEnd = () => {
      handle.removeEventListener("pointermove", onMove)
      handle.removeEventListener("pointerup", onEnd)
      handle.removeEventListener("pointercancel", onEnd)
      setDragSize(null)

      // Commit once: a single store update and a single undo step for the
      // whole drag. The inline size written above already equals what React
      // will render from the new props, so it is left in place (resetting it
      // first could flash the old size for a frame).
      element.style.transition = initialTransition

      const committed = latest
      if (!committed) {
        return
      }

      actions.setProp(nodeId, (props: Record<string, unknown>) => {
        if (committed.width !== undefined) {
          setResponsiveProp(props, viewport, "fullWidth", false)
          setResponsiveProp(props, viewport, "width", committed.width)
        }

        if (committed.height !== undefined) {
          setResponsiveProp(props, viewport, heightKey, committed.height)
        }
      })
    }

    handle.addEventListener("pointermove", onMove)
    handle.addEventListener("pointerup", onEnd)
    handle.addEventListener("pointercancel", onEnd)
  }

  const right = box.left + box.width
  const bottom = box.top + box.height

  return (
    <>
      <div
        aria-hidden
        className={cn(handleClassName, "h-6 w-2 cursor-ew-resize")}
        style={{ left: right - 4, top: box.top + box.height / 2 - 12 }}
        onPointerDown={(event) => startResize("x", event)}
      />
      <div
        aria-hidden
        className={cn(handleClassName, "h-2 w-6 cursor-ns-resize")}
        style={{ left: box.left + box.width / 2 - 12, top: bottom - 4 }}
        onPointerDown={(event) => startResize("y", event)}
      />
      <div
        aria-hidden
        className={cn(handleClassName, "size-3 cursor-nwse-resize")}
        style={{ left: right - 6, top: bottom - 6 }}
        onPointerDown={(event) => startResize("xy", event)}
      />
      {dragSize ? (
        <div
          className="pointer-events-none fixed z-20 rounded-md bg-primary px-1.5 py-0.5 text-[11px] font-medium text-primary-foreground tabular-nums shadow-sm"
          style={{ left: right + 10, top: bottom + 10 }}
        >
          {dragSize.width} × {dragSize.height}
        </div>
      ) : null}
    </>
  )
}
