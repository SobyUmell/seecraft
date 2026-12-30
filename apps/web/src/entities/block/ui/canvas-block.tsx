"use client"

import { useNode } from "@craftjs/core"
import type { ReactNode } from "react"
import { cn } from "@workspace/ui/lib/utils"
import {
  getCanvasClassName,
  getCanvasStyle,
  getPageCanvasStyle,
  resolveResponsiveProps,
} from "../lib/responsive"
import { useEditorViewport } from "../model/viewport-context"
import { useBlockContextMenu } from "./use-block-context-menu"

type CanvasProps = {
  className?: string
  children?: ReactNode
  backgroundColor?: string
  borderColor?: string
  textColor?: string
  borderRadius?: number
  padding?: number
  paddingX?: number
  paddingY?: number
  alignSelf?: string
  alignItems?: string
  direction?: "row" | "column"
  gap?: number
  width?: number
  minWidth?: number
  maxWidth?: number
  minHeight?: number
  fullWidth?: boolean
  responsive?: Record<string, unknown>
}

export function Canvas(props: CanvasProps) {
  const {
    id,
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({ selected: node.events.selected }))
  const viewport = useEditorViewport()
  const handleContextMenu = useBlockContextMenu(id)
  const resolved = resolveResponsiveProps(props, viewport)

  return (
    <div
      ref={(ref) => {
        if (ref) {
          connect(drag(ref))
        }
      }}
      className={cn(
        id === "ROOT"
          ? "min-h-[360px] border transition-all hover:border-border"
          : "min-h-[360px] rounded-3xl border transition-all hover:border-border",
        getCanvasClassName(resolved.className ?? props.className),
        selected ? "shadow-sm ring-2 ring-ring/70" : ""
      )}
      style={(id === "ROOT" ? getPageCanvasStyle : getCanvasStyle)(
        props,
        viewport
      )}
      onContextMenu={handleContextMenu}
    >
      {props.children}
    </div>
  )
}

Canvas.craft = {
  displayName: "Canvas",
}

export function FormBlock(props: CanvasProps) {
  const {
    id,
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({ selected: node.events.selected }))
  const viewport = useEditorViewport()
  const handleContextMenu = useBlockContextMenu(id)
  const resolved = resolveResponsiveProps(props, viewport)

  return (
    <form
      ref={(ref) => {
        if (ref) {
          connect(drag(ref))
        }
      }}
      className={cn(
        "min-h-[220px] rounded-3xl border transition-all hover:border-border",
        String(resolved.className ?? props.className ?? ""),
        selected ? "shadow-sm ring-2 ring-ring/70" : ""
      )}
      style={getCanvasStyle(props, viewport)}
      onSubmit={(event) => event.preventDefault()}
      onContextMenu={handleContextMenu}
    >
      {props.children}
    </form>
  )
}

FormBlock.craft = {
  displayName: "Form",
}
