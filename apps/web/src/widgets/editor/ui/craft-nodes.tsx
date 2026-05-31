"use client"

import { useNode } from "@craftjs/core"
import type { MouseEvent, ReactNode } from "react"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { cn } from "@workspace/ui/lib/utils"
import {
  getButtonBlockStyle,
  getBlockWrapperStyle,
  getCanvasStyle,
  getInputBlockStyle,
  getTextBlockStyle,
  resolveResponsiveProps,
} from "./editor-responsive"
import { useEditorViewport } from "./editor-viewport-context"
import { useEditorNodeCommand } from "./editor-node-command-context"

type TextBlockProps = {
  text: string
  fontSize: number
  color: string
  fontFamily?: string
  fontWeight?: string
  textAlign?: "left" | "center" | "right"
  lineHeight?: string
  letterSpacing?: string
  alignSelf?: string
  width?: number
  minWidth?: number
  maxWidth?: number
  responsive?: Record<string, unknown>
}

function useNodeContextMenu(nodeId: string) {
  const nodeCommand = useEditorNodeCommand()

  return (event: MouseEvent<HTMLElement>) => {
    if (!nodeCommand || nodeId === "ROOT") {
      return
    }

    event.preventDefault()
    event.stopPropagation()
    nodeCommand.openNodeCommand({
      nodeId,
      x: event.clientX,
      y: event.clientY,
    })
  }
}

export function TextBlock(props: TextBlockProps) {
  const {
    id,
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({ selected: node.events.selected }))
  const viewport = useEditorViewport()
  const handleContextMenu = useNodeContextMenu(id)
  const resolved = resolveResponsiveProps(
    props as unknown as Record<string, unknown>,
    viewport
  )

  return (
    <p
      ref={(ref) => {
        if (ref) {
          connect(drag(ref))
        }
      }}
      style={getTextBlockStyle(
        props as unknown as Record<string, unknown>,
        viewport
      )}
      onContextMenu={handleContextMenu}
      className={cn(
        "my-2 rounded-xl px-1 py-1 leading-tight transition-all hover:ring-1 hover:ring-border/80",
        selected ? "shadow-sm ring-2 ring-ring/70" : ""
      )}
    >
      {String(resolved.text ?? props.text)}
    </p>
  )
}

TextBlock.craft = {
  displayName: "Text",
  props: {
    text: "Text",
    fontSize: 20,
    color: "var(--foreground)",
    fontFamily: "Inter, sans-serif",
    fontWeight: "400",
    textAlign: "left",
  },
}

type ButtonBlockProps = {
  text: string
  variant: "default" | "outline" | "secondary"
  backgroundColor?: string
  textColor?: string
  fontSize?: number
  fontFamily?: string
  fontWeight?: string
  borderRadius?: number
  paddingX?: number
  paddingY?: number
  alignSelf?: string
  width?: number
  minWidth?: number
  maxWidth?: number
  fullWidth?: boolean
  responsive?: Record<string, unknown>
}

export function ButtonBlock(props: ButtonBlockProps) {
  const {
    id,
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({ selected: node.events.selected }))
  const viewport = useEditorViewport()
  const handleContextMenu = useNodeContextMenu(id)
  const resolved = resolveResponsiveProps(
    props as unknown as Record<string, unknown>,
    viewport
  )

  return (
    <div
      ref={(ref) => {
        if (ref) {
          connect(drag(ref))
        }
      }}
      className={cn(
        "my-4 rounded-2xl p-1 transition-all hover:ring-1 hover:ring-border/80",
        selected ? "shadow-sm ring-2 ring-ring/70" : ""
      )}
      style={getBlockWrapperStyle(
        props as unknown as Record<string, unknown>,
        viewport
      )}
      onContextMenu={handleContextMenu}
    >
      <Button
        variant={
          (resolved.variant as ButtonBlockProps["variant"]) ?? props.variant
        }
        className={resolved.fullWidth ? "w-full" : undefined}
        style={getButtonBlockStyle(
          props as unknown as Record<string, unknown>,
          viewport
        )}
      >
        {String(resolved.text ?? props.text)}
      </Button>
    </div>
  )
}

ButtonBlock.craft = {
  displayName: "Button",
  props: {
    text: "Button",
    variant: "default",
    fontFamily: "Inter, sans-serif",
    fontWeight: "500",
    paddingX: 14,
    paddingY: 10,
  },
}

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
  direction?: "row" | "column"
  gap?: number
  width?: number
  minWidth?: number
  maxWidth?: number
  minHeight?: number
  responsive?: Record<string, unknown>
}

export function Canvas(props: CanvasProps) {
  const {
    id,
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({ selected: node.events.selected }))
  const viewport = useEditorViewport()
  const handleContextMenu = useNodeContextMenu(id)
  const resolved = resolveResponsiveProps(
    props as unknown as Record<string, unknown>,
    viewport
  )

  return (
    <div
      ref={(ref) => {
        if (ref) {
          connect(drag(ref))
        }
      }}
      className={cn(
        "min-h-[360px] rounded-3xl border transition-all hover:border-border",
        String(resolved.className ?? props.className ?? ""),
        selected ? "shadow-sm ring-2 ring-ring/70" : ""
      )}
      style={getCanvasStyle(
        props as unknown as Record<string, unknown>,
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
  const handleContextMenu = useNodeContextMenu(id)
  const resolved = resolveResponsiveProps(
    props as unknown as Record<string, unknown>,
    viewport
  )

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
      style={getCanvasStyle(
        props as unknown as Record<string, unknown>,
        viewport
      )}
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

type InputBlockProps = {
  placeholder: string
  name?: string
  backgroundColor?: string
  borderColor?: string
  textColor?: string
  fontSize?: number
  fontFamily?: string
  fontWeight?: string
  lineHeight?: string
  letterSpacing?: string
  borderRadius?: number
  alignSelf?: string
  width?: number
  minWidth?: number
  maxWidth?: number
  responsive?: Record<string, unknown>
}

export function InputBlock(props: InputBlockProps) {
  const {
    id,
    connectors: { connect, drag },
    selected,
  } = useNode((node) => ({ selected: node.events.selected }))
  const viewport = useEditorViewport()
  const handleContextMenu = useNodeContextMenu(id)
  const resolved = resolveResponsiveProps(
    props as unknown as Record<string, unknown>,
    viewport
  )

  return (
    <div
      ref={(ref) => {
        if (ref) {
          connect(drag(ref))
        }
      }}
      className={cn(
        "my-3 rounded-2xl p-1 transition-all hover:ring-1 hover:ring-border/80",
        selected ? "shadow-sm ring-2 ring-ring/70" : ""
      )}
      style={getBlockWrapperStyle(
        props as unknown as Record<string, unknown>,
        viewport
      )}
      onContextMenu={handleContextMenu}
    >
      <Input
        placeholder={String(resolved.placeholder ?? props.placeholder)}
        style={getInputBlockStyle(
          props as unknown as Record<string, unknown>,
          viewport
        )}
      />
    </div>
  )
}

InputBlock.craft = {
  displayName: "Input",
  props: {
    placeholder: "Email",
    borderRadius: 10,
  },
}
