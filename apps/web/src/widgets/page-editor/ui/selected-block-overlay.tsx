"use client"

import { useEditor, useNode } from "@craftjs/core"
import { useEffect, useState, type ReactElement } from "react"
import { createPortal } from "react-dom"
import type { ScreenBox } from "@/entities/block"
import { BlockPositionToolbar } from "@/features/block-position"
import { BlockResizeHandles } from "@/features/block-resize"
import {
  BlockColorControls,
  BlockSpacingControls,
} from "@/features/block-style"

function isSameBox(a: ScreenBox | null, b: ScreenBox) {
  return (
    a !== null &&
    a.left === b.left &&
    a.top === b.top &&
    a.width === b.width &&
    a.height === b.height
  )
}

/**
 * Craft.js `onRender` component: renders every node unchanged and, for the
 * selected block, overlays the positioning toolbar and resize handles.
 */
export function SelectedBlockOverlay({ render }: { render: ReactElement }) {
  const { id, dom, isSelected } = useNode((node) => ({
    dom: node.dom,
    isSelected: node.events.selected,
  }))
  const { enabled } = useEditor((state) => ({
    enabled: state.options.enabled,
  }))
  const [box, setBox] = useState<ScreenBox | null>(null)
  const isActive = enabled && isSelected && id !== "ROOT" && dom !== null

  // Follow the element on screen. React Flow pans and zooms the canvas with
  // CSS transforms, which fire no scroll/resize events, so poll per frame
  // while the block is selected.
  useEffect(() => {
    if (!isActive || !dom) {
      return
    }

    let frame = 0
    const track = () => {
      const rect = dom.getBoundingClientRect()
      const next = {
        left: rect.left,
        top: rect.top,
        width: rect.width,
        height: rect.height,
      }
      setBox((previous) => (isSameBox(previous, next) ? previous : next))
      frame = requestAnimationFrame(track)
    }
    frame = requestAnimationFrame(track)

    return () => cancelAnimationFrame(frame)
  }, [dom, isActive])

  return (
    <>
      {render}
      {isActive && box
        ? createPortal(
            <>
              <BlockPositionToolbar nodeId={id} box={box}>
                <BlockColorControls nodeId={id} />
                <BlockSpacingControls nodeId={id} />
              </BlockPositionToolbar>
              <BlockResizeHandles nodeId={id} box={box} />
            </>,
            document.getElementById("editor-block-overlays") ?? document.body
          )
        : null}
    </>
  )
}
